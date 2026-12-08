import React, { useState } from 'react';
import { X, Check, Minus, Plus } from 'lucide-react';
import { formatEgp, Product, ProductVariant } from '../data/products';

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export const ProductQuickView: React.FC<ProductQuickViewProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const handleConfirmAdd = () => {
    onAddToCart(product, activeVariant, qty);
    setQty(1);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`تفاصيل ${product.name} ${product.accentWord}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2B2622]/45 backdrop-blur-[4px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[820px] max-h-[90vh] overflow-y-auto lume-scroll bg-[color:var(--section)] rounded-2xl shadow-2xl border border-[color:var(--line)] grid grid-cols-1 md:grid-cols-[340px_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[color:var(--ink)] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image */}
        <div className="bg-[#E3DFDA] min-h-[280px] md:min-h-full relative overflow-hidden">
          {product.isHeroCrop ? (
            <div
              role="img"
              aria-label={`${product.name} ${product.accentWord}`}
              style={{
                backgroundImage: `url("${product.image}")`,
                backgroundSize: '306.8% auto',
                backgroundPosition: '50% 47%',
              }}
              className="w-full h-full min-h-[300px] bg-no-repeat"
            />
          ) : (
            <img
              src={product.image}
              alt={`${product.name} ${product.accentWord}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Details */}
        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[12px] font-medium text-[color:var(--ink2)]">
              {product.categoryLabel}
              {product.noteTag ? ` · ${product.noteTag}` : ''}
            </p>

            <h3 className="font-ruqaa text-[32px] leading-[1.25] text-[color:var(--ink)] mt-2">
              {product.name}{' '}
              <span className="text-[color:var(--accent)]">{product.accentWord}</span>
            </h3>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-[24px] font-semibold text-[color:var(--ink)] tabular-nums">
                {formatEgp(activeVariant.priceEgp)}
              </span>
              {product.compareAtEgp && (
                <span className="text-[15px] text-[color:var(--ink2)] line-through tabular-nums">
                  {formatEgp(product.compareAtEgp)}
                </span>
              )}
            </div>

            <p className="text-[14.5px] leading-[1.75] text-[color:var(--ink2)] mt-4">
              {product.fullDesc}
            </p>

            {/* Variants */}
            <div className="mt-5">
              <span className="block text-[12px] font-semibold text-[color:var(--ink)] mb-2">
                الحجم والخيار
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isSelected = v.id === activeVariant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`h-9 px-4 rounded-full text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[color:var(--ink)] text-white'
                          : 'border border-[color:var(--line)] text-[color:var(--ink)] hover:border-[color:var(--ink)]'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key Benefits */}
            <ul className="mt-5 space-y-2 border-t border-[color:var(--line)] pt-4">
              {product.benefits.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2.5 text-[13.5px] text-[color:var(--ink2)] leading-[1.6]"
                >
                  <Check className="w-4 h-4 text-[color:var(--accent)] shrink-0 mt-1" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {/* Specs */}
            <dl className="mt-4 border-t border-[color:var(--line)]">
              {product.specs.map((s) => (
                <div
                  key={s.label}
                  className="grid grid-cols-[115px_1fr] gap-3 py-2 border-b border-[color:var(--line)] text-[12.5px]"
                >
                  <dt className="font-semibold text-[color:var(--ink)]">{s.label}</dt>
                  <dd className="text-[color:var(--ink2)] m-0">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Quantity + Add to bag */}
          <div className="mt-6 pt-4 flex items-center gap-3">
            <div className="flex items-center border border-[color:var(--line)] rounded-full h-11 px-1.5 bg-white/70">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="تقليل الكمية"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[color:var(--ink)] hover:bg-[#2B2622]/5 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-[14px] font-medium tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="زيادة الكمية"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[color:var(--ink)] hover:bg-[#2B2622]/5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              className="flex-1 h-11 px-6 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              أضف إلى الحقيبة · {formatEgp(activeVariant.priceEgp * qty)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
