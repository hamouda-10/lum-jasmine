import React, { useEffect, useRef } from 'react';
import { HERO_POSTER_URL, STORY_VIDEO_URL } from '../data/products';
import { FPS, StoryFrameEngine, TOTAL_FRAMES, VIDEO_DURATION } from '../utils/frameEngine';

interface StoryStageProps {
  onAddSignatureAndShop: () => void;
  onJumpToTime: (seconds: number) => void;
  onJumpToShop: () => void;
  storySectionRef: React.RefObject<HTMLElement | null>;
}

interface ChapterConfig {
  id: string;
  inTime: number;
  outTime: number;
  stagger: number;
  position: 'top' | 'bottom';
  eyebrow: string;
  line1: string;
  line2: string;
  lightSecondLine: boolean;
  hasShopCta?: boolean;
}

const CHAPTERS: ChapterConfig[] = [
  {
    id: 'ch-1',
    inTime: 1.35,
    outTime: 3.15,
    stagger: 0.09,
    position: 'bottom',
    eyebrow: 'التركيبة النقية',
    line1: 'ياسمين أبيض،',
    line2: 'في أنبوب فاخر.',
    lightSecondLine: false,
  },
  {
    id: 'ch-2',
    inTime: 4.95,
    outTime: 6.0,
    stagger: 0.25,
    position: 'top',
    eyebrow: 'المشكلة اليومية',
    line1: 'جفاف اليدين',
    line2: 'يفقدك الراحة.',
    lightSecondLine: true,
  },
  {
    id: 'ch-3',
    inTime: 6.45,
    outTime: 7.95,
    stagger: 0.09,
    position: 'top',
    eyebrow: 'طريقة الاستخدام',
    line1: 'قطرة صغيرة تكفي.',
    line2: 'وزّعيها بنعومة.',
    lightSecondLine: true,
  },
  {
    id: 'ch-4',
    inTime: 8.35,
    outTime: 9.75,
    stagger: 0.09,
    position: 'top',
    eyebrow: 'النتيجة الفورية',
    line1: 'تستعيد البشرة نعومتها.',
    line2: 'كأنها وُلدت من جديد.',
    lightSecondLine: true,
    hasShopCta: true,
  },
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easeOutCubic(x: number): number {
  const c = clamp(x, 0, 1);
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

export const StoryStage: React.FC<StoryStageProps> = ({
  onAddSignatureAndShop,
  onJumpToTime,
  onJumpToShop,
  storySectionRef,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const heroGroupRef = useRef<HTMLDivElement>(null);
  const chapterContainerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chapterLineRefs = useRef<(HTMLElement | null)[][]>(CHAPTERS.map(() => []));

  useEffect(() => {
    // Load entrance animation (body.on after 2 animation frames, 1.5s failsafe)
    let raf1 = 0;
    let raf2 = 0;
    const failsafe = window.setTimeout(() => {
      document.body.classList.add('on');
    }, 1500);

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        document.body.classList.add('on');
        window.clearTimeout(failsafe);
      });
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });

    let t = 0;
    let targetTime = 0;
    let lastDrawSig = '';
    let hasFirstFrame = false;
    let lastTs = performance.now();
    let needsRender = true;
    let animId = 0;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas) {
        canvas.width = Math.round(vw * dpr);
        canvas.height = Math.round(vh * dpr);
      }
      lastDrawSig = '';
      needsRender = true;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const engine = new StoryFrameEngine(STORY_VIDEO_URL, () => {
      needsRender = true;
    });
    engine.start();

    const drawCover = (bmp: ImageBitmap, alpha: number) => {
      if (!ctx) return;
      const cw = vw * dpr;
      const ch = vh * dpr;
      const scale = Math.max(cw / 1920, ch / 1080);
      const dw = 1920 * scale;
      const dh = 1080 * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;
      ctx.globalAlpha = alpha;
      ctx.drawImage(bmp, dx, dy, dw, dh);
    };

    const updateCopyAndStage = (curT: number, storyRect: DOMRect) => {
      // 1. Hero copy reversible fade/lift
      const h = 1 - easeOutCubic((curT - 0.2) / 0.6);
      const heroEl = heroGroupRef.current;
      if (heroEl) {
        if (h <= 0.001) {
          heroEl.style.visibility = 'hidden';
          heroEl.style.opacity = '0';
          heroEl.style.pointerEvents = 'none';
        } else {
          heroEl.style.visibility = 'visible';
          heroEl.style.opacity = h.toFixed(4);
          heroEl.style.transform = `translate3d(0, ${((1 - h) * -14).toFixed(2)}px, 0)`;
          heroEl.style.pointerEvents = 'none';
        }
      }

      // 2. Chapters reversible ease + blur + translateY
      for (let c = 0; c < CHAPTERS.length; c++) {
        const ch = CHAPTERS[c];
        const container = chapterContainerRefs.current[c];
        const lines = chapterLineRefs.current[c] || [];
        let maxK = 0;

        for (let n = 0; n < lines.length; n++) {
          const el = lines[n];
          if (!el) continue;
          const kIn = easeOutCubic((curT - (ch.inTime + n * ch.stagger)) / 0.45);
          const kOut = 1 - easeOutCubic((curT - (ch.outTime + n * 0.04)) / 0.35);
          const k = Math.min(kIn, kOut);
          if (k > maxK) maxK = k;

          el.style.opacity = k.toFixed(4);
          if (k >= 0.999) {
            el.style.transform = '';
            el.style.filter = '';
          } else {
            el.style.transform = `translate3d(0, ${((1 - k) * 16).toFixed(2)}px, 0)`;
            el.style.filter = `blur(${((1 - k) * 5).toFixed(2)}px)`;
          }
        }

        if (container) {
          container.style.visibility = maxK <= 0.002 ? 'hidden' : 'visible';
        }
      }

      // 3. Release parallax + blur as #shop rises over stage
      const out = clamp((vh - storyRect.bottom) / vh, 0, 1);
      const kOutStage = easeOutCubic(out);
      const stageEl = stageRef.current;
      if (stageEl) {
        stageEl.style.transform =
          kOutStage > 0.001 ? `translate3d(0, ${(kOutStage * 18).toFixed(3)}vh, 0)` : '';
      }
      const blurVal = kOutStage > 0.005 ? `blur(${(kOutStage * 10).toFixed(2)}px)` : '';
      if (canvas) canvas.style.filter = blurVal;
      if (posterRef.current) posterRef.current.style.filter = blurVal;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const sectionEl = storySectionRef.current;
      if (sectionEl) {
        const rect = sectionEl.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const p = clamp(-rect.top / scrollable, 0, 1);
        targetTime = VIDEO_DURATION * clamp((p - 0.015) / 0.97, 0, 1);

        if (reducedMotion) {
          t = targetTime;
        } else {
          const diff = targetTime - t;
          if (Math.abs(diff) < 0.002) {
            t = targetTime;
          } else {
            t += diff * (1 - Math.exp(-dt * 5.5));
          }
        }

        const f = clamp(t * FPS, 0, TOTAL_FRAMES - 1);
        const i = Math.floor(f);
        const nextI = Math.min(TOTAL_FRAMES - 1, i + 1);
        const mix = f - i;

        engine.setPlayhead(f, targetTime * FPS);

        const baseFrame = engine.getNearestFrame(i);
        const nextBmp = mix > 0.02 ? engine.getExactFrame(nextI) : null;
        const sig = `${baseFrame ? baseFrame.index : -1}|${nextBmp ? nextI : -1}|${
          nextBmp ? mix.toFixed(2) : '0'
        }|${vw}x${vh}x${dpr}`;

        if (baseFrame && ctx && canvas && (sig !== lastDrawSig || needsRender)) {
          ctx.globalAlpha = 1;
          drawCover(baseFrame.bitmap, 1);
          if (nextBmp && baseFrame.index === i && mix > 0.02) {
            drawCover(nextBmp, mix);
          }
          ctx.globalAlpha = 1;
          lastDrawSig = sig;
          needsRender = false;
          if (!hasFirstFrame) {
            hasFirstFrame = true;
            canvas.classList.add('ready');
          }
        }

        updateCopyAndStage(t, rect);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cancelAnimationFrame(animId);
      window.clearTimeout(failsafe);
      window.removeEventListener('resize', resizeCanvas);
      engine.destroy();
    };
  }, [storySectionRef]);

  return (
    <section
      id="story"
      ref={storySectionRef}
      aria-label="قصة كريم لومي بالياسمين"
      className="story-section"
    >
      <div ref={stageRef} className="story-stage">
        {/* Layer 1: Hero still poster */}
        <img
          ref={posterRef}
          src={HERO_POSTER_URL}
          alt="أنبوب كريم لومي بالياسمين الأبيض واقف وسط بركة كريم لؤلؤية بتموجات ناعمة وزهرة ياسمين"
          referrerPolicy="no-referrer"
          className="story-poster"
        />

        {/* Layer 2: Scroll-scrubbed canvas */}
        <canvas ref={canvasRef} aria-hidden="true" className="story-canvas" />

        {/* Layer 3: Hero copy (t = 0) */}
        <div ref={heroGroupRef} className="story-copy-layer">
          {/* Eyebrow */}
          <p
            className="hero-enter hero-enter-eyebrow absolute left-1/2 -translate-x-1/2 top-[max(78px,calc(var(--u)*86))] text-center text-[max(11px,calc(var(--u)*12.5))] font-semibold tracking-[0.14em] text-[color:var(--ink)] whitespace-nowrap"
            style={{ textShadow: '0 1px 16px rgba(250,249,246,0.75)' }}
          >
            كريم الياسمين لليدين · ٧٥ مل
          </p>

          {/* Hero description in Ruqaa calligraphy */}
          <h1
            className="hero-enter hero-enter-desc font-ruqaa absolute left-1/2 -translate-x-1/2 bottom-[max(150px,calc(var(--u)*134))] text-center text-[max(26px,calc(var(--u)*36))] leading-[1.35] text-[color:var(--ink)] w-[min(90vw,720px)]"
            style={{ textShadow: '0 2px 24px rgba(250,249,246,0.85)', textWrap: 'balance' }}
          >
            كريم ياسمين ناعم
            <br />
            ليدين حريريتين ومعصمين متألقين.
          </h1>

          {/* Hero CTA row */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-[max(40px,calc(var(--u)*56))] flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-[calc(var(--u)*28)] pointer-events-auto">
            <button
              type="button"
              onClick={onAddSignatureAndShop}
              className="hero-enter hero-enter-pill h-[max(44px,calc(var(--u)*46))] px-[max(26px,calc(var(--u)*32))] rounded-full border border-[color:var(--ink)] bg-white/60 backdrop-blur-sm text-[color:var(--ink)] hover:bg-[color:var(--ink)] hover:text-white text-[max(14px,calc(var(--u)*15.5))] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)]"
            >
              أضف إلى الحقيبة · ٥٨٠ ج.م
            </button>

            <button
              type="button"
              onClick={() => onJumpToTime(6.6)}
              className="hero-enter hero-enter-link text-[max(14px,calc(var(--u)*15.5))] font-medium text-[color:var(--ink)] underline underline-offset-4 decoration-1 hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)] rounded-sm px-1"
              style={{ textShadow: '0 1px 14px rgba(250,249,246,0.8)' }}
            >
              شاهدي كيف يعمل
            </button>
          </div>

          {/* Scroll cue (bottom-left in RTL, hidden on narrow screens) */}
          <div
            className="hero-enter hero-enter-cue hidden md:flex flex-col items-center gap-2.5 absolute left-[calc(var(--u)*38)] bottom-[calc(var(--u)*34)]"
            aria-hidden="true"
          >
            <span className="text-[max(10px,calc(var(--u)*10.5))] font-medium tracking-[0.12em] text-[color:var(--ink)]">
              مرّر للأسفل
            </span>
            <span className="scroll-cue-line block" />
          </div>
        </div>

        {/* Layer 4: Four scroll-driven chapters */}
        {CHAPTERS.map((ch, cIdx) => {
          const posClass =
            ch.position === 'bottom'
              ? 'bottom-[max(56px,calc(var(--u)*66))] top-auto'
              : 'top-[max(84px,calc(var(--u)*96))]';

          return (
            <div
              key={ch.id}
              ref={(el) => {
                chapterContainerRefs.current[cIdx] = el;
              }}
              style={{ visibility: 'hidden' }}
              className={`absolute left-1/2 -translate-x-1/2 ${posClass} z-10 w-[min(92vw,760px)] text-center pointer-events-none`}
            >
              {/* Eyebrow (line index 0) */}
              <p
                ref={(el) => {
                  chapterLineRefs.current[cIdx][0] = el;
                }}
                style={{ opacity: 0, textShadow: '0 1px 18px rgba(250,249,246,0.85)' }}
                className="text-[max(11px,calc(var(--u)*12))] font-semibold tracking-[0.14em] text-[color:var(--ink)] mb-[max(12px,calc(var(--u)*16))]"
              >
                {ch.eyebrow}
              </p>

              {/* Ruqaa Headline (line index 1 & 2) */}
              <h2
                className="font-ruqaa text-[max(32px,calc(var(--u)*52))] leading-[1.28] text-[color:var(--ink)]"
                style={{ textShadow: '0 2px 26px rgba(250,249,246,0.9)', textWrap: 'balance' }}
              >
                <span
                  ref={(el) => {
                    chapterLineRefs.current[cIdx][1] = el;
                  }}
                  style={{ opacity: 0 }}
                  className="block font-bold"
                >
                  {ch.line1}
                </span>
                <span
                  ref={(el) => {
                    chapterLineRefs.current[cIdx][2] = el;
                  }}
                  style={{ opacity: 0 }}
                  className={`block ${
                    ch.lightSecondLine ? 'font-normal text-[color:var(--light-headline)]' : 'font-bold'
                  }`}
                >
                  {ch.line2}
                </span>
              </h2>

              {/* Optional Chapter 4 CTA (line index 3) */}
              {ch.hasShopCta && (
                <div
                  ref={(el) => {
                    chapterLineRefs.current[cIdx][3] = el;
                  }}
                  style={{ opacity: 0 }}
                  className="mt-[max(18px,calc(var(--u)*22))] pointer-events-auto"
                >
                  <button
                    type="button"
                    onClick={onJumpToShop}
                    className="h-[max(40px,calc(var(--u)*42))] px-[max(24px,calc(var(--u)*26))] rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[max(13.5px,calc(var(--u)*14.5))] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)]"
                  >
                    تسوّقي الكريم الآن
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
