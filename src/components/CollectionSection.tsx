import React, { useMemo, useState } from 'react';
import { CreditCard, ShieldCheck, Smartphone, Truck, Wallet } from 'lucide-react';
import {
  CATEGORY_TABS,
  formatEgp,
  Product,
  ProductCategory,
  ProductVariant,
} from '../data/products';

interface CollectionSectionProps {
  products: Product[];
  onAddToCart: (product: Product, variant: ProductVariant) => void;
  onSelectProduct: (product: Product) => void;
  onOpenCart: () => void;
}

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  products,
  onAddToCart,
  onSelectProduct,
  onOpenCart,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [addedId, setAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return products;
    return products.filter((p) => p.category === activeCategory);
  }, [activeCategory, products]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    onAddToCart(product, product.variants[0]);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <section
      id="collection"
      aria-label="مجموعة لومي للعناية بالياسمين"
      className="relative z-[2] bg-[color:var(--section)] border-t border-[color:var(--line)] pt-20 pb-16 px-5"
    >
      <div className="w-full max-w-[1140px] mx-auto">
        {/* Section Header + Category Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[color:var(--line)]">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.16em] text-[color:var(--ink2)]">
              مجموعة لومي الكاملة · أسعار بالجنيه المصري
            </p>
            <h2 className="font-ruqaa text-[36px] md:text-[46px] leading-[1.25] text-[color:var(--ink)] mt-2">
              طقوس الياسمين <span className="text-[color:var(--accent)]">للبشرة واليدين</span>
            </h2>
            <p className="text-[14.5px] text-[color:var(--ink2)] mt-2 max-w-[540px] leading-[1.7]">
              تركيبات متناغمة مستخلصة من الياسمين الأبيض وزبدة الشيا لتكمل روتين عنايتك اليومية، مع توصيل سريع لجميع محافظات مصر.
            </p>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div
            role="tablist"
            aria-label="تصفية المنتجات حسب الفئة"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFECE7] rounded-full self-start lg:self-auto"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`h-9 px-4 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[color:var(--ink)] text-white'
                      : 'text-[color:var(--ink2)] hover:text-[color:var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Uniform 3-column Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12 mt-12">
          {filteredProducts.map((product) => {
            const isAdded = addedId === product.id;
            return (
              <article
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="group cursor-pointer flex flex-col"
              >
                {/* Uniform 3:4 Image Frame */}
                <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[#E3DFDA] transition-transform duration-300 ease-out group-hover:-translate-y-1">
                  {product.isHeroCrop ? (
                    <div
                      role="img"
                      aria-label={`${product.name} ${product.accentWord}`}
                      style={{
                        backgroundImage: `url("${product.image}")`,
                        backgroundSize: '306.8% auto',
                        backgroundPosition: '50% 47%',
                      }}
                      className="w-full h-full bg-no-repeat transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <img
                      src={product.image}
                      alt={`${product.name} ${product.accentWord}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                </div>

                {/* Clean Metadata (Zero-Pill Discipline) */}
                <div className="pt-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[color:var(--ink2)]">
                    <span>
                      {product.categoryLabel} · {product.sizeLabel}
                    </span>
                    {product.noteTag && (
                      <span className="font-medium text-[color:var(--accent)]">
                        {product.noteTag}
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex items-baseline justify-between gap-3">
                    <h3 className="font-ruqaa text-[24px] leading-[1.3] text-[color:var(--ink)] group-hover:text-[color:var(--accent)] transition-colors">
                      {product.name}{' '}
                      <span className="text-[color:var(--accent)]">{product.accentWord}</span>
                    </h3>
                    <div className="text-left shrink-0">
                      <span className="text-[16px] font-semibold text-[color:var(--ink)] tabular-nums">
                        {formatEgp(product.priceEgp)}
                      </span>
                      {product.compareAtEgp && (
                        <span className="block text-[12px] text-[color:var(--ink2)] line-through tabular-nums">
                          {formatEgp(product.compareAtEgp)}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-[13.5px] leading-[1.65] text-[color:var(--ink2)] mt-2 line-clamp-2">
                    {product.shortDesc}
                  </p>

                  {/* Actions Row */}
                  <div className="mt-4 pt-3 border-t border-[color:var(--line)] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      className="h-10 px-5 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isAdded ? 'أُضيف إلى الحقيبة' : 'أضف إلى الحقيبة'}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProduct(product);
                      }}
                      className="text-[13px] font-medium text-[color:var(--ink2)] hover:text-[color:var(--ink)] underline underline-offset-4 decoration-1 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      التفاصيل والمكونات
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Local Egyptian Payment & Shipping Assurance Band */}
        <div className="mt-20 pt-12 border-t border-[color:var(--line)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.16em] text-[color:var(--ink2)]">
                تجربة تسوق مصرية متكاملة
              </p>
              <h3 className="font-ruqaa text-[30px] md:text-[34px] text-[color:var(--ink)] mt-1">
                خيارات دفع محلية مرنة وشحن لجميع المحافظات
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenCart}
              className="self-start md:self-auto text-[13.5px] font-medium text-[color:var(--ink)] underline underline-offset-4 decoration-1 hover:opacity-70 transition-opacity cursor-pointer whitespace-nowrap"
            >
              مراجعة الحقيبة وإتمام الطلب
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="border-t border-[color:var(--line)] pt-4">
              <Smartphone className="w-5 h-5 text-[color:var(--accent)] mb-2.5" />
              <h4 className="text-[14.5px] font-semibold text-[color:var(--ink)]">إنستا باي (InstaPay)</h4>
              <p className="text-[12.5px] text-[color:var(--ink2)] mt-1 leading-[1.6]">
                تحويل لحظي مجاني بالجنيه المصري وتأكيد فوري لطلبك.
              </p>
            </div>

            <div className="border-t border-[color:var(--line)] pt-4">
              <Wallet className="w-5 h-5 text-[color:var(--accent)] mb-2.5" />
              <h4 className="text-[14.5px] font-semibold text-[color:var(--ink)]">المحافظ الإلكترونية</h4>
              <p className="text-[12.5px] text-[color:var(--ink2)] mt-1 leading-[1.6]">
                فودافون كاش، اتصالات كاش، أورنج كاش، و WE Pay.
              </p>
            </div>

            <div className="border-t border-[color:var(--line)] pt-4">
              <CreditCard className="w-5 h-5 text-[color:var(--accent)] mb-2.5" />
              <h4 className="text-[14.5px] font-semibold text-[color:var(--ink)]">ميزة وفيزا وماستركارد</h4>
              <p className="text-[12.5px] text-[color:var(--ink2)] mt-1 leading-[1.6]">
                دفع إلكتروني مشفر بجميع بطاقات البنوك المصرية.
              </p>
            </div>

            <div className="border-t border-[color:var(--line)] pt-4">
              <ShieldCheck className="w-5 h-5 text-[color:var(--accent)] mb-2.5" />
              <h4 className="text-[14.5px] font-semibold text-[color:var(--ink)]">تقسيط فاليو وسهولة</h4>
              <p className="text-[12.5px] text-[color:var(--ink2)] mt-1 leading-[1.6]">
                خطط تقسيط ميسّرة على ٣ أو ٦ أو ١٢ شهراً بدون فوائد.
              </p>
            </div>

            <div className="border-t border-[color:var(--line)] pt-4">
              <Truck className="w-5 h-5 text-[color:var(--accent)] mb-2.5" />
              <h4 className="text-[14.5px] font-semibold text-[color:var(--ink)]">الدفع عند الاستلام</h4>
              <p className="text-[12.5px] text-[color:var(--ink2)] mt-1 leading-[1.6]">
                توصيل سريع للقاهرة والمحافظات مع شحن مجاني فوق ١٬٠٠٠ ج.م.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Wordmark */}
        <footer className="mt-20 pt-10 border-t border-[color:var(--line)] text-center">
          <div className="font-ruqaa text-[32px] text-[color:var(--ink)] leading-none">لومي</div>
          <p className="text-[12px] tracking-[0.38em] text-[color:var(--ink2)] mt-2 uppercase">
            LUMÉ · CAIRO
          </p>
          <p className="text-[12.5px] text-[color:var(--ink2)] mt-4">
            عناية نباتية فاخرة بالياسمين الأبيض · جميع الأسعار بالجنيه المصري (ج.م)
          </p>
        </footer>
      </div>
    </section>
  );
};
