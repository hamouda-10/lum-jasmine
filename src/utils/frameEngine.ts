export const TOTAL_FRAMES = 250;
export const FPS = 25;
export const VIDEO_DURATION = TOTAL_FRAMES / FPS; // 10.0 s

const WORKER_SCRIPT = `
'use strict';

const ENCODER_CODE = \`
  let canvas = null;
  let ctx = null;
  self.onmessage = async (e) => {
    const { index, bitmap, width, height } = e.data;
    try {
      if (!canvas || canvas.width !== width || canvas.height !== height) {
        canvas = new OffscreenCanvas(width, height);
        ctx = canvas.getContext('2d', { willReadFrequently: true });
      }
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();
      const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.86 });
      self.postMessage({ index, blob });
    } catch (err) {
      try { bitmap.close(); } catch (_) {}
      self.postMessage({ index, error: String(err) });
    }
  };
\`;

function readStr(view, offset) {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3)
  );
}

function findBoxes(view, start, end) {
  const boxes = [];
  let pos = start;
  while (pos + 8 <= end) {
    let size = view.getUint32(pos);
    const type = readStr(view, pos + 4);
    let header = 8;
    if (size === 1 && pos + 16 <= end) {
      const hi = view.getUint32(pos + 8);
      const lo = view.getUint32(pos + 12);
      size = hi * 4294967296 + lo;
      header = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < header || pos + size > end) break;
    boxes.push({ type, start: pos + header, end: pos + size });
    pos += size;
  }
  return boxes;
}

function parseMoov(buf) {
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  const topBoxes = findBoxes(view, 0, buf.byteLength);
  let moov = topBoxes.find((b) => b.type === 'moov');
  if (!moov) {
    // Search for 'moov' signature if buffer starts mid-file
    for (let i = 0; i <= buf.byteLength - 8; i++) {
      if (bytes[i + 4] === 0x6d && bytes[i + 5] === 0x6f && bytes[i + 6] === 0x6f && bytes[i + 7] === 0x76) {
        const size = view.getUint32(i);
        if (size >= 8 && i + size <= buf.byteLength) {
          moov = { type: 'moov', start: i + 8, end: i + size };
          break;
        }
      }
    }
  }
  if (!moov) throw new Error('moov box not found');

  const traks = findBoxes(view, moov.start, moov.end).filter((b) => b.type === 'trak');
  for (const trak of traks) {
    const mdia = findBoxes(view, trak.start, trak.end).find((b) => b.type === 'mdia');
    if (!mdia) continue;
    const minf = findBoxes(view, mdia.start, mdia.end).find((b) => b.type === 'minf');
    if (!minf) continue;
    const stbl = findBoxes(view, minf.start, minf.end).find((b) => b.type === 'stbl');
    if (!stbl) continue;

    const stblChildren = findBoxes(view, stbl.start, stbl.end);
    const stsd = stblChildren.find((b) => b.type === 'stsd');
    const stsz = stblChildren.find((b) => b.type === 'stsz');
    const stsc = stblChildren.find((b) => b.type === 'stsc');
    const stco = stblChildren.find((b) => b.type === 'stco');
    const co64 = stblChildren.find((b) => b.type === 'co64');
    const stss = stblChildren.find((b) => b.type === 'stss');
    if (!stsd || !stsz || !stsc || (!stco && !co64)) continue;

    // Parse stsd -> avc1 -> avcC
    const entryStart = stsd.start + 8;
    const entries = findBoxes(view, entryStart, stsd.end);
    const avc1 = entries.find((b) => b.type === 'avc1' || b.type === 'avc3');
    if (!avc1) continue;

    const avcChildren = findBoxes(view, avc1.start + 78, avc1.end);
    const avcC = avcChildren.find((b) => b.type === 'avcC');
    if (!avcC) continue;

    const description = bytes.slice(avcC.start, avcC.end);
    const hex = (n) => n.toString(16).padStart(2, '0');
    const codec = 'avc1.' + hex(description[1]) + hex(description[2]) + hex(description[3]);

    // stsz
    const sampleSizeDefault = view.getUint32(stsz.start + 4);
    const sampleCount = view.getUint32(stsz.start + 8);
    const sizes = new Uint32Array(sampleCount);
    if (sampleSizeDefault > 0) {
      sizes.fill(sampleSizeDefault);
    } else {
      for (let i = 0; i < sampleCount; i++) {
        sizes[i] = view.getUint32(stsz.start + 12 + i * 4);
      }
    }

    // stco / co64
    const chunkOffsets = [];
    if (stco) {
      const count = view.getUint32(stco.start + 4);
      for (let i = 0; i < count; i++) {
        chunkOffsets.push(view.getUint32(stco.start + 8 + i * 4));
      }
    } else if (co64) {
      const count = view.getUint32(co64.start + 4);
      for (let i = 0; i < count; i++) {
        const hi = view.getUint32(co64.start + 8 + i * 8);
        const lo = view.getUint32(co64.start + 12 + i * 8);
        chunkOffsets.push(hi * 4294967296 + lo);
      }
    }

    // stsc
    const stscCount = view.getUint32(stsc.start + 4);
    const stscEntries = [];
    for (let i = 0; i < stscCount; i++) {
      stscEntries.push({
        firstChunk: view.getUint32(stsc.start + 8 + i * 12),
        samplesPerChunk: view.getUint32(stsc.start + 12 + i * 12),
      });
    }

    // stss (keyframes)
    const keyframes = new Set();
    if (stss) {
      const count = view.getUint32(stss.start + 4);
      for (let i = 0; i < count; i++) {
        keyframes.add(view.getUint32(stss.start + 8 + i * 4) - 1);
      }
    } else {
      keyframes.add(0);
    }

    // Map samples to byte offsets
    const samples = [];
    let sampleIdx = 0;
    for (let chunkIdx = 0; chunkIdx < chunkOffsets.length && sampleIdx < sampleCount; chunkIdx++) {
      const chunkNum = chunkIdx + 1;
      let spc = stscEntries[0].samplesPerChunk;
      for (let j = 0; j < stscEntries.length; j++) {
        if (stscEntries[j].firstChunk <= chunkNum) {
          spc = stscEntries[j].samplesPerChunk;
        } else {
          break;
        }
      }
      let offset = chunkOffsets[chunkIdx];
      for (let s = 0; s < spc && sampleIdx < sampleCount; s++) {
        const size = sizes[sampleIdx];
        samples.push({
          index: sampleIdx,
          offset,
          size,
          key: keyframes.has(sampleIdx) || sampleIdx === 0,
        });
        offset += size;
        sampleIdx++;
      }
    }

    return { codec, description, samples };
  }
  throw new Error('No avc1 video track found');
}

self.onmessage = async (e) => {
  const { url, width, height } = e.data;
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    self.postMessage({ type: 'fallback', reason: 'no-webcodecs' });
    return;
  }

  let encoders = [];
  let encoderUrl = null;
  try {
    const headRes = await fetch(url, { method: 'HEAD' });
    if (!headRes.ok) throw new Error('HEAD failed');
    const totalSize = Number(headRes.headers.get('content-length') || 0);
    if (!totalSize) throw new Error('Missing content-length');

    // Fetch last 256KB for moov
    const tailSize = Math.min(262144, totalSize);
    const tailStart = totalSize - tailSize;
    const tailRes = await fetch(url, {
      headers: { Range: 'bytes=' + tailStart + '-' + (totalSize - 1) },
    });
    if (!tailRes.ok) throw new Error('Tail range failed');
    const tailBuf = await tailRes.arrayBuffer();

    let parsed;
    try {
      parsed = parseMoov(tailBuf);
    } catch (_) {
      // Try first 256KB in case moov is faststart
      const headChunkRes = await fetch(url, {
        headers: { Range: 'bytes=0-' + (tailSize - 1) },
      });
      if (!headChunkRes.ok) throw new Error('Head range failed');
      const headBuf = await headChunkRes.arrayBuffer();
      parsed = parseMoov(headBuf);
    }

    const { codec, description, samples } = parsed;
    const support = await VideoDecoder.isConfigSupported({ codec, description });
    if (!support.supported) throw new Error('Codec unsupported: ' + codec);

    // Spawn 3 nested encoder workers
    encoderUrl = URL.createObjectURL(new Blob([ENCODER_CODE], { type: 'application/javascript' }));
    let inFlightEncode = 0;
    let encodedCount = 0;
    let rr = 0;
    let resolveAllEncoded;
    const allEncodedPromise = new Promise((r) => { resolveAllEncoded = r; });

    for (let i = 0; i < 3; i++) {
      const w = new Worker(encoderUrl);
      w.onmessage = (ev) => {
        inFlightEncode--;
        encodedCount++;
        if (ev.data.blob) {
          self.postMessage({ type: 'frame', index: ev.data.index, blob: ev.data.blob });
        }
        if (encodedCount >= samples.length && resolveAllEncoded) {
          resolveAllEncoded();
        }
      };
      encoders.push(w);
    }

    let decoderError = null;
    let decodedCount = 0;
    const decoder = new VideoDecoder({
      output: (frame) => {
        const idx = Math.round(frame.timestamp / 40000);
        decodedCount++;
        createImageBitmap(frame, {
          resizeWidth: width,
          resizeHeight: height,
          resizeQuality: 'high',
        })
          .then((bitmap) => {
            frame.close();
            inFlightEncode++;
            const target = encoders[rr % encoders.length];
            rr++;
            target.postMessage({ index: idx, bitmap, width, height }, [bitmap]);
          })
          .catch(() => {
            try { frame.close(); } catch (_) {}
            encodedCount++;
            if (encodedCount >= samples.length && resolveAllEncoded) {
              resolveAllEncoded();
            }
          });
      },
      error: (err) => {
        decoderError = err;
      },
    });

    decoder.configure({ codec, description, optimizeForLatency: false });

    // Stream video body into one ArrayBuffer
    const bodyRes = await fetch(url, {
      headers: { Range: 'bytes=0-' + (totalSize - 1) },
    });
    if (!bodyRes.ok || !bodyRes.body) throw new Error('Body stream failed');

    const fullBytes = new Uint8Array(totalSize);
    const reader = bodyRes.body.getReader();
    let loadedBytes = 0;
    let nextSample = 0;

    const feedAvailable = async () => {
      while (nextSample < samples.length) {
        if (decoderError) throw decoderError;
        const s = samples[nextSample];
        if (s.offset + s.size > loadedBytes) break;

        while (decoder.decodeQueueSize + inFlightEncode >= 12) {
          await new Promise((r) => setTimeout(r, 8));
          if (decoderError) throw decoderError;
        }

        const chunk = new EncodedVideoChunk({
          type: s.key ? 'key' : 'delta',
          timestamp: s.index * 40000,
          duration: 40000,
          data: fullBytes.subarray(s.offset, s.offset + s.size),
        });
        decoder.decode(chunk);
        nextSample++;
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        fullBytes.set(value, loadedBytes);
        loadedBytes += value.byteLength;
        await feedAvailable();
      }
    }

    await feedAvailable();
    await decoder.flush();
    decoder.close();
    if (decodedCount > 0) {
      await Promise.race([
        allEncodedPromise,
        new Promise((r) => setTimeout(r, 15000)),
      ]);
    }
    self.postMessage({ type: 'done', total: samples.length });
  } catch (err) {
    self.postMessage({ type: 'fallback', reason: String(err) });
  } finally {
    encoders.forEach((w) => {
      try { w.terminate(); } catch (_) {}
    });
    if (encoderUrl) {
      try { URL.revokeObjectURL(encoderUrl); } catch (_) {}
    }
  }
};
`;

export class StoryFrameEngine {
  private url: string;
  private blobs: (Blob | null)[] = new Array(TOTAL_FRAMES).fill(null);
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private worker: Worker | null = null;
  private workerUrl: string | null = null;
  private destroyed = false;
  private fallbackActive = false;
  private onFrameAvailable: () => void;
  private currentFrame = 0;
  private targetFrame = 0;

  constructor(url: string, onFrameAvailable: () => void) {
    this.url = url;
    this.onFrameAvailable = onFrameAvailable;
  }

  start(): void {
    if (this.destroyed) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const maxDim = Math.max(window.screen.width, window.screen.height) * dpr;
    const width = maxDim > 1700 ? 1920 : 1440;
    const height = maxDim > 1700 ? 1080 : 810;

    if (typeof Worker !== 'undefined' && typeof VideoDecoder !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
      try {
        this.workerUrl = URL.createObjectURL(new Blob([WORKER_SCRIPT], { type: 'application/javascript' }));
        this.worker = new Worker(this.workerUrl);
        this.worker.onmessage = (e) => {
          if (this.destroyed) return;
          const msg = e.data;
          if (msg.type === 'frame' && msg.blob) {
            this.blobs[msg.index] = msg.blob;
            this.pumpBitmaps();
            if (Math.abs(msg.index - this.currentFrame) <= 20) {
              this.onFrameAvailable();
            }
          } else if (msg.type === 'fallback') {
            this.startVideoFallback();
          }
        };
        this.worker.onerror = () => {
          if (!this.destroyed) this.startVideoFallback();
        };
        this.worker.postMessage({ url: this.url, width, height });
        return;
      } catch {
        this.startVideoFallback();
        return;
      }
    }
    this.startVideoFallback();
  }

  private async startVideoFallback(): Promise<void> {
    if (this.fallbackActive || this.destroyed) return;
    this.fallbackActive = true;
    this.cleanupWorker();

    try {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = 'anonymous';
      video.preload = 'auto';
      video.src = this.url;

      await new Promise<void>((resolve, reject) => {
        const onReady = () => {
          cleanup();
          resolve();
        };
        const onErr = () => {
          cleanup();
          reject(new Error('Video fallback load failed'));
        };
        const cleanup = () => {
          video.removeEventListener('loadeddata', onReady);
          video.removeEventListener('error', onErr);
        };
        video.addEventListener('loadeddata', onReady);
        video.addEventListener('error', onErr);
        video.load();
      });

      const canvas = document.createElement('canvas');
      canvas.width = 1440;
      canvas.height = 810;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Capture evenly spaced frames first for instant scrubbing, then fill all 250
      const order: number[] = [];
      const seen = new Set<number>();
      for (const step of [10, 5, 2, 1]) {
        for (let i = 0; i < TOTAL_FRAMES; i += step) {
          if (!seen.has(i)) {
            seen.add(i);
            order.push(i);
          }
        }
      }

      for (const idx of order) {
        if (this.destroyed) break;
        if (this.blobs[idx]) continue;

        const seekTime = (idx + 0.5) / FPS;
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          video.addEventListener('seeked', onSeeked);
          video.currentTime = Math.min(seekTime, Math.max(0, (video.duration || VIDEO_DURATION) - 0.02));
        });

        if (this.destroyed) break;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.84)
        );
        if (blob && !this.destroyed) {
          this.blobs[idx] = blob;
          this.pumpBitmaps();
          this.onFrameAvailable();
        }
      }
      video.src = '';
    } catch {
      // Poster remains visible gracefully if CORS/network prevents decode
    }
  }

  setPlayhead(current: number, target: number): void {
    this.currentFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(current)));
    this.targetFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(target)));
    this.pumpBitmaps();
  }

  private pumpBitmaps(): void {
    if (this.destroyed) return;
    if (this.decoding.size >= 10) return;

    const dir = this.targetFrame >= this.currentFrame ? 1 : -1;
    const priority: number[] = [];

    // Immediate neighborhood +-3
    priority.push(this.currentFrame);
    for (let d = 1; d <= 3; d++) {
      priority.push(this.currentFrame + d * dir);
      priority.push(this.currentFrame - d * dir);
    }
    // 24 ahead along scrub direction
    for (let d = 4; d <= 24; d++) {
      priority.push(this.currentFrame + d * dir);
    }

    for (const idx of priority) {
      if (this.decoding.size >= 10) break;
      if (idx < 0 || idx >= TOTAL_FRAMES) continue;
      if (this.bitmaps.has(idx) || this.decoding.has(idx)) continue;
      const blob = this.blobs[idx];
      if (!blob) continue;

      this.decoding.add(idx);
      createImageBitmap(blob)
        .then((bmp) => {
          this.decoding.delete(idx);
          if (this.destroyed) {
            bmp.close();
            return;
          }
          this.bitmaps.set(idx, bmp);
          this.evictFarBitmaps();
          this.onFrameAvailable();
          this.pumpBitmaps();
        })
        .catch(() => {
          this.decoding.delete(idx);
        });
    }
  }

  private evictFarBitmaps(): void {
    if (this.bitmaps.size <= 48) return;
    const entries = Array.from(this.bitmaps.keys()).map((idx) => ({
      idx,
      dist: Math.min(Math.abs(idx - this.currentFrame), Math.abs(idx - this.targetFrame)),
    }));
    entries.sort((a, b) => b.dist - a.dist);
    const toRemove = this.bitmaps.size - 36;
    for (let i = 0; i < toRemove && i < entries.length; i++) {
      const idx = entries[i].idx;
      const bmp = this.bitmaps.get(idx);
      if (bmp) {
        try {
          bmp.close();
        } catch {
          // ignore
        }
        this.bitmaps.delete(idx);
      }
    }
  }

  getExactFrame(index: number): ImageBitmap | null {
    return this.bitmaps.get(index) || null;
  }

  getNearestFrame(index: number): { index: number; bitmap: ImageBitmap } | null {
    const exact = this.bitmaps.get(index);
    if (exact) return { index, bitmap: exact };
    for (let d = 1; d <= 40; d++) {
      const plus = index + d;
      if (plus < TOTAL_FRAMES) {
        const b = this.bitmaps.get(plus);
        if (b) return { index: plus, bitmap: b };
      }
      const minus = index - d;
      if (minus >= 0) {
        const b = this.bitmaps.get(minus);
        if (b) return { index: minus, bitmap: b };
      }
    }
    return null;
  }

  private cleanupWorker(): void {
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        // ignore
      }
      this.worker = null;
    }
    if (this.workerUrl) {
      try {
        URL.revokeObjectURL(this.workerUrl);
      } catch {
        // ignore
      }
      this.workerUrl = null;
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.cleanupWorker();
    this.bitmaps.forEach((bmp) => {
      try {
        bmp.close();
      } catch {
        // ignore
      }
    });
    this.bitmaps.clear();
    this.blobs.fill(null);
  }
}
