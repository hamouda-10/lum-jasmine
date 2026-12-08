import React, { useEffect, useRef, useState } from 'react';
import { formatEgp, HERO_CARD_URL, Product, ProductVariant } from '../data/products';

interface SignatureShopSectionProps {
  signatureProduct: Product;
  onAddToCart: (product: Product, variant: ProductVariant) => void;
  onJumpToCollection: () => void;
}

const FEATURES = [
  {
    num: '٠١',
    title: 'أيدٍ ناعمة ومشرقة',
    desc: 'يساعد على إبقاء اليدين ناعمتين وصحيتين طوال اليوم.',
  },
  {
    num: '٠٢',
    title: 'قطرة صغيرة تكفي',
    desc: 'تركيز غني يدوم طويلاً ويمتصه الجلد في ثوانٍ.',
  },
  {
    num: '٠٣',
    title: 'في أي وقت',
    desc: 'صباحاً، مساءً، أو متى احتاجت بشرتك لمسة عناية.',
  },
];

export const SignatureShopSection: React.FC<SignatureShopSectionProps> = ({
  signatureProduct,
  onAddToCart,
  onJumpToCollection,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    signatureProduct.variants[0]
  );
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleAdd = () => {
    onAddToCart(signatureProduct, selectedVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section
      id="shop"
      ref={sectionRef}
      aria-label="المنتج الرئيسي - كريم لومي بالياسمين"
      className="shop-section min-h-screen flex flex-col justify-center pt-24 pb-16 md:pt-28 md:pb-20 px-5"
    >
      <div className="w-full max-w-[920px] mx-auto">
        {/* Two-column signature product spotlight */}
        <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] gap-8 md:gap-14 items-start">
          {/* Cropped Hero Still Card */}
          <div
            role="img"
            aria-label="أنبوب كريم لومي بالياسمين الأبيض وسط بركة كريم بتموجات ناعمة وزهرة ياسمين"
            style={{
              backgroundImage: `url("${HERO_CARD_URL}")`,
              transitionDelay: '0s',
            }}
            className={`reveal-item ${
              revealed ? 'is-visible' : ''
            } signature-product-card w-full max-w-[420px] mx-auto md:mx-0`}
          />

          {/* Product Details */}
          <div className="pt-1 md:pt-3">
            <p
              style={{ transitionDelay: '0.08s' }}
              className={`reveal-item ${
                revealed ? 'is-visible' : ''
              } text-[12px] font-semibold tracking-[0.18em] text-[color:var(--ink2)]`}
            >
              الإصدار الرئيسي · متجر لومي
            </p>

            <h2
              style={{ transitionDelay: '0.14s' }}
              className={`reveal-item ${
                revealed ? 'is-visible' : ''
              } font-ruqaa text-[38px] md:text-[48px] leading-[1.2] text-[color:var(--ink)] mt-3`}
            >
              {signatureProduct.name}{' '}
              <span className="text-[color:var(--accent)]">{signatureProduct.accentWord}</span>
            </h2>

            <p
              style={{ transitionDelay: '0.2s' }}
              className={`reveal-item ${
                revealed ? 'is-visible' : ''
              } text-[15px] md:text-[16px] leading-[1.7] text-[color:var(--ink2)] mt-3 max-w-[420px]`}
            >
              {signatureProduct.shortDesc}
            </p>

            {/* Price in EGP */}
            <div
              style={{ transitionDelay: '0.26s' }}
              className={`reveal-item ${
                revealed ? 'is-visible' : ''
              } mt-5 flex items-baseline gap-3`}
            >
              <span className="text-[28px] md:text-[32px] font-medium text-[color:var(--ink)] tabular-nums">
                {formatEgp(selectedVariant.priceEgp)}
              </span>
              <span className="text-[12.5px] text-[color:var(--ink2)]">
                شامل ضريبة القيمة المضافة · شحن مجاني للطلبات فوق ١٬٠٠٠ ج.م
              </span>
            </div>

            {/* Size Selector */}
            <div
              style={{ transitionDelay: '0.29s' }}
              className={`reveal-item ${revealed ? 'is-visible' : ''} mt-5 flex flex-wrap gap-2.5`}
            >
              {signatureProduct.variants.map((variant) => {
                const active = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`h-10 px-4 rounded-full text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[color:var(--ink)] text-white'
                        : 'border border-[color:var(--line)] text-[color:var(--ink)] hover:border-[color:var(--ink)] bg-transparent'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>

            {/* Hairline Spec Rows */}
            <dl
              style={{ transitionDelay: '0.32s' }}
              className={`reveal-item ${
                revealed ? 'is-visible' : ''
              } mt-6 border-t border-[color:var(--line)]`}
            >
              {signatureProduct.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-[128px_1fr] gap-4 py-2.5 border-b border-[color:var(--line)] text-[13px] leading-[1.6]"
                >
                  <dt className="font-semibold text-[color:var(--ink)]">{spec.label}</dt>
                  <dd className="text-[color:var(--ink2)] m-0">{spec.value}</dd>
                </div>
              ))}
            </dl>

            {/* Primary CTA + Secondary browse link */}
            <div
              style={{ transitionDelay: '0.38s' }}
              className={`reveal-item ${
                revealed ? 'is-visible' : ''
              } mt-6 flex flex-wrap items-center gap-4`}
            >
              <button
                type="button"
                onClick={handleAdd}
                className="h-11 px-7 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)] focus-visible:ring-offset-2"
              >
                {justAdded ? 'تمت الإضافة إلى الحقيبة' : `أضف إلى الحقيبة · ${formatEgp(selectedVariant.priceEgp)}`}
              </button>

              <button
                type="button"
                onClick={onJumpToCollection}
                className="text-[13.5px] font-medium text-[color:var(--ink)] underline underline-offset-4 decoration-1 hover:opacity-70 transition-opacity cursor-pointer whitespace-nowrap"
              >
                استكشفي كامل المجموعة
              </button>
            </div>
          </div>
        </div>

        {/* Three Editorial Feature Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mt-14 md:mt-16">
          {FEATURES.map((feat, idx) => (
            <div
              key={feat.num}
              style={{ transitionDelay: `${idx * 0.1}s` }}
              className={`reveal-item ${
                revealed ? 'is-visible' : ''
              } border-t border-[color:var(--line)] pt-5`}
            >
              <span className="block text-[12px] font-medium text-[color:var(--accent)] tabular-nums">
                {feat.num}
              </span>
              <h3 className="font-ruqaa text-[22px] leading-[1.35] text-[color:var(--ink)] mt-2">
                {feat.title}
              </h3>
              <p className="text-[13.5px] leading-[1.65] text-[color:var(--ink2)] mt-1.5">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
