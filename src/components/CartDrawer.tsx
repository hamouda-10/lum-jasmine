import React, { useState } from 'react';
import { Minus, Plus, Trash2, X, ShoppingBag, Tag, ReceiptText } from 'lucide-react';
import {
  formatEgp,
  FREE_SHIPPING_THRESHOLD_EGP,
  Product,
  ProductVariant,
  PROMO_CODES,
} from '../data/products';

export interface CartItem {
  key: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface SavedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorateName: string;
  eta: string;
  paymentTitle: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: { name: string; variantLabel: string; quantity: number; priceEgp: number }[];
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  promoCode: string | null;
  savedOrders: SavedOrder[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyPromo: (code: string | null) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  promoCode,
  savedOrders,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onProceedToCheckout,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [showOrders, setShowOrders] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.variant.priceEgp * item.quantity, 0);
  const promoMeta = promoCode ? PROMO_CODES[promoCode] : null;
  const discountAmount = promoMeta ? Math.round((subtotal * promoMeta.discountPercent) / 100) : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_EGP - afterDiscount);
  const freeShippingProgress = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100);

  const handleApplyPromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    if (PROMO_CODES[cleaned]) {
      onApplyPromo(cleaned);
      setPromoMessage({ type: 'ok', text: `تم تفعيل الكود: ${PROMO_CODES[cleaned].label}` });
      setPromoInput('');
    } else {
      setPromoMessage({
        type: 'err',
        text: 'كود الخصم غير صحيح. جرّبي LUME10 أو JASMINE15',
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="حقيبة التسوق"
      className="fixed inset-0 z-50 flex justify-end bg-[#2B2622]/40 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] h-full bg-[color:var(--section)] shadow-2xl flex flex-col border-r border-[color:var(--line)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[color:var(--line)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-ruqaa text-[28px] leading-none text-[color:var(--ink)]">
              {showOrders ? 'طلباتي السابقة' : 'حقيبة التسوق'}
            </h2>
            {!showOrders && items.length > 0 && (
              <span className="text-[12.5px] text-[color:var(--ink2)] tabular-nums">
                ({items.reduce((s, i) => s + i.quantity, 0)})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {savedOrders.length > 0 && (
              <button
                type="button"
                onClick={() => setShowOrders((v) => !v)}
                className="h-9 px-3 rounded-full border border-[color:var(--line)] text-[12px] font-medium text-[color:var(--ink)] hover:border-[color:var(--ink)] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ReceiptText className="w-3.5 h-3.5" />
                <span>{showOrders ? 'العودة للحقيبة' : `طلباتي (${savedOrders.length})`}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق الحقيبة"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[color:var(--ink)] hover:bg-[#2B2622]/6 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Orders View */}
        {showOrders ? (
          <div className="flex-1 overflow-y-auto lume-scroll p-6 space-y-4">
            {savedOrders.map((order) => (
              <div
                key={order.orderNumber}
                className="p-4 rounded-xl bg-white border border-[color:var(--line)] space-y-2.5"
              >
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-[color:var(--ink)] tabular-nums">
                    طلب #{order.orderNumber}
                  </span>
                  <span className="text-[color:var(--accent)] font-medium">تم التأكيد</span>
                </div>
                <p className="text-[12px] text-[color:var(--ink2)]">
                  {order.createdAt} · {order.governorateName} ({order.eta})
                </p>
                <div className="border-t border-[color:var(--line)] pt-2 space-y-1 text-[12.5px] text-[color:var(--ink2)]">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span>
                        {it.name} × {it.quantity}
                      </span>
                      <span className="tabular-nums">{formatEgp(it.priceEgp * it.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[color:var(--line)] pt-2 flex items-center justify-between text-[13px]">
                  <span className="text-[color:var(--ink2)]">{order.paymentTitle}</span>
                  <span className="font-semibold text-[color:var(--ink)] tabular-nums">
                    {formatEgp(order.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-10 h-10 text-[color:var(--ink2)] opacity-40 mb-4" />
            <h3 className="font-ruqaa text-[26px] text-[color:var(--ink)]">حقيبتك فارغة حالياً</h3>
            <p className="text-[14px] text-[color:var(--ink2)] mt-2 max-w-[280px] leading-[1.7]">
              اختاري ما يناسبك من مجموعة لومي بالياسمين الأبيض للعناية اليومية باليدين والجسم.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 h-11 px-7 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              تصفّحي المنتجات
            </button>
          </div>
        ) : (
          <>
            {/* Free shipping progress bar */}
            <div className="px-6 py-3.5 bg-[#F2EFEA] border-b border-[color:var(--line)]">
              <div className="flex items-center justify-between text-[12.5px] text-[color:var(--ink)] mb-2">
                {remainingForFreeShipping === 0 ? (
                  <span className="font-medium text-[color:var(--ink)]">
                    مبارك! حصلتِ على شحن مجاني لجميع محافظات مصر
                  </span>
                ) : (
                  <span>
                    أضيفي{' '}
                    <strong className="font-semibold tabular-nums">
                      {formatEgp(remainingForFreeShipping)}
                    </strong>{' '}
                    للحصول على شحن مجاني
                  </span>
                )}
                <span className="text-[11.5px] text-[color:var(--ink2)] tabular-nums">
                  {Math.round(freeShippingProgress)}٪
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#2B2622]/10 overflow-hidden">
                <div
                  className="h-full bg-[color:var(--gold)] transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto lume-scroll px-6 py-4 divide-y divide-[color:var(--line)]">
              {items.map((item) => (
                <div key={item.key} className="py-4 flex gap-4">
                  {/* Thumbnail */}
                  <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#E3DFDA] shrink-0">
                    {item.product.isHeroCrop ? (
                      <div
                        style={{
                          backgroundImage: `url("${item.product.image}")`,
                          backgroundSize: '306.8% auto',
                          backgroundPosition: '50% 47%',
                        }}
                        className="w-full h-full bg-no-repeat"
                      />
                    ) : (
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-ruqaa text-[19px] leading-[1.3] text-[color:var(--ink)]">
                          {item.product.name}{' '}
                          <span className="text-[color:var(--accent)]">
                            {item.product.accentWord}
                          </span>
                        </h4>
                        <p className="text-[12px] text-[color:var(--ink2)] mt-0.5">
                          {item.variant.label}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`حذف ${item.product.name}`}
                        className="p-1.5 text-[color:var(--ink2)] hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[color:var(--line)] rounded-full h-8 px-1 bg-white/80">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="تقليل الكمية"
                          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#2B2622]/5 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-[13px] font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="زيادة الكمية"
                          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#2B2622]/5 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-[14.5px] font-semibold text-[color:var(--ink)] tabular-nums">
                        {formatEgp(item.variant.priceEgp * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo + Totals + Checkout Button */}
            <div className="px-6 py-5 border-t border-[color:var(--line)] bg-white/75 space-y-4">
              {/* Promo code */}
              <form onSubmit={handleApplyPromoSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-[color:var(--ink2)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="كود الخصم (مثال: LUME10)"
                    className="w-full h-10 pr-10 pl-3 rounded-full border border-[color:var(--line)] bg-white text-[13px] text-[color:var(--ink)] placeholder:text-[color:var(--ink2)]/70 focus:outline-none focus:border-[color:var(--ink)]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-full border border-[color:var(--ink)] text-[color:var(--ink)] hover:bg-[color:var(--ink)] hover:text-white text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  تطبيق
                </button>
              </form>

              {promoMessage && (
                <p
                  className={`text-[12px] ${
                    promoMessage.type === 'ok' ? 'text-emerald-800' : 'text-red-700'
                  }`}
                >
                  {promoMessage.text}
                </p>
              )}

              {promoCode && promoMeta && (
                <div className="flex items-center justify-between text-[12.5px] text-emerald-800">
                  <span>كود الخصم المفعّل: {promoCode} ({promoMeta.label})</span>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyPromo(null);
                      setPromoMessage(null);
                    }}
                    className="underline cursor-pointer"
                  >
                    إزالة
                  </button>
                </div>
              )}

              {/* Summary lines */}
              <div className="space-y-1.5 text-[13.5px]">
                <div className="flex justify-between text-[color:var(--ink2)]">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums">{formatEgp(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>الخصم</span>
                    <span className="tabular-nums">- {formatEgp(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[color:var(--ink2)]">
                  <span>الشحن داخل مصر</span>
                  <span>
                    {remainingForFreeShipping === 0 ? 'مجاني' : 'يُحتسب حسب المحافظة'}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-[color:var(--line)] text-[color:var(--ink)]">
                  <span className="font-semibold">الإجمالي التقديري</span>
                  <span className="text-[19px] font-semibold tabular-nums">
                    {formatEgp(afterDiscount)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full h-12 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[14.5px] font-medium transition-colors cursor-pointer"
              >
                إتمام الطلب والدفع بالجنيه المصري
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
