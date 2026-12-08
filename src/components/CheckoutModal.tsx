import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  CreditCard,
  Smartphone,
  Wallet,
  Truck,
  CalendarClock,
  X,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  EGYPT_GOVERNORATES,
  formatEgp,
  FREE_SHIPPING_THRESHOLD_EGP,
  PAYMENT_METHODS,
  PaymentMethodId,
  PROMO_CODES,
} from '../data/products';
import { CartItem, SavedOrder } from './CartDrawer';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  promoCode: string | null;
  onClose: () => void;
  onOrderComplete: (order: SavedOrder) => void;
}

type CheckoutStep = 'shipping' | 'payment' | 'confirmed';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  promoCode,
  onClose,
  onOrderComplete,
}) => {
  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateId, setGovernorateId] = useState(EGYPT_GOVERNORATES[0].id);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [instaPayRef, setInstaPayRef] = useState('');
  const [copiedIpa, setCopiedIpa] = useState(false);

  const [walletProvider, setWalletProvider] = useState<'vodafone' | 'etisalat' | 'orange' | 'we'>(
    'vodafone'
  );
  const [walletNumber, setWalletNumber] = useState('');

  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [installmentProvider, setInstallmentProvider] = useState<'valu' | 'souhoola' | 'sympl'>(
    'valu'
  );
  const [installmentMonths, setInstallmentMonths] = useState<3 | 6 | 12>(6);
  const [installmentPhone, setInstallmentPhone] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<SavedOrder | null>(null);

  if (!isOpen) return null;

  const selectedGov =
    EGYPT_GOVERNORATES.find((g) => g.id === governorateId) || EGYPT_GOVERNORATES[0];

  const subtotal = items.reduce((sum, item) => sum + item.variant.priceEgp * item.quantity, 0);
  const promoMeta = promoCode ? PROMO_CODES[promoCode] : null;
  const discount = promoMeta ? Math.round((subtotal * promoMeta.discountPercent) / 100) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP ? 0 : selectedGov.shippingEgp;
  const total = afterDiscount + shipping;

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const detectCardNetwork = (raw: string): string => {
    const d = raw.replace(/\D/g, '');
    if (d.startsWith('5078')) return 'ميزة (Meeza)';
    if (d.startsWith('4')) return 'فيزا (Visa)';
    if (/^5[1-5]/.test(d)) return 'ماستركارد (Mastercard)';
    return 'ميزة · فيزا · ماستركارد';
  };

  const handleCopyIpa = () => {
    navigator.clipboard?.writeText('lume.egypt@instapay').catch(() => {});
    setCopiedIpa(true);
    window.setTimeout(() => setCopiedIpa(false), 1800);
  };

  const validateShipping = (): boolean => {
    if (fullName.trim().length < 3) {
      setFormError('يرجى إدخال الاسم بالكامل.');
      return false;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح مكوّن من ١١ رقماً (يبدأ بـ 010 / 011 / 012 / 015).');
      return false;
    }
    if (address.trim().length < 8) {
      setFormError('يرجى إدخال العنوان بالتفصيل (المنطقة، الشارع، رقم العقار).');
      return false;
    }
    setFormError(null);
    return true;
  };

  const validatePayment = (): boolean => {
    if (paymentMethod === 'wallet') {
      const cleanWallet = walletNumber.replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanWallet)) {
        setFormError('يرجى إدخال رقم المحفظة الإلكترونية الصحيح المكوّن من ١١ رقماً.');
        return false;
      }
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (cardHolder.trim().length < 3) {
        setFormError('يرجى إدخال الاسم المكتوب على البطاقة.');
        return false;
      }
      if (digits.length < 16) {
        setFormError('يرجى إدخال رقم البطاقة المكوّن من ١٦ رقماً.');
        return false;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setFormError('يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY.');
        return false;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setFormError('يرجى إدخال رمز الأمان CVV المكوّن من ٣ أرقام.');
        return false;
      }
    } else if (paymentMethod === 'valu') {
      const cleanP = (installmentPhone || phone).replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanP)) {
        setFormError('يرجى إدخال رقم الهاتف المسجّل في حساب التقسيط.');
        return false;
      }
    }
    setFormError(null);
    return true;
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateShipping()) {
      if (!walletNumber) setWalletNumber(phone);
      if (!installmentPhone) setInstallmentPhone(phone);
      setStep('payment');
    }
  };

  const handleCompleteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePayment()) return;

    const selectedPaymentInfo = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
    let paymentTitle = selectedPaymentInfo?.title || 'الدفع عند الاستلام';
    if (paymentMethod === 'wallet') {
      const names = {
        vodafone: 'فودافون كاش',
        etisalat: 'اتصالات كاش',
        orange: 'أورنج كاش',
        we: 'WE Pay',
      };
      paymentTitle = `محفظة ${names[walletProvider]}`;
    } else if (paymentMethod === 'valu') {
      const names = { valu: 'فاليو (valU)', souhoola: 'سهولة', sympl: 'سيمبل' };
      paymentTitle = `تقسيط ${names[installmentProvider]} (${installmentMonths} أشهر)`;
    }

    const orderNum = `LM-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowStr = new Date().toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const newOrder: SavedOrder = {
      orderNumber: orderNum,
      createdAt: nowStr,
      customerName: fullName.trim(),
      phone: phone.trim(),
      governorateName: selectedGov.name,
      eta: selectedGov.eta,
      paymentTitle,
      subtotal,
      discount,
      shipping,
      total,
      items: items.map((i) => ({
        name: `${i.product.name} ${i.product.accentWord}`,
        variantLabel: i.variant.label,
        quantity: i.quantity,
        priceEgp: i.variant.priceEgp,
      })),
    };

    setConfirmedOrder(newOrder);
    onOrderComplete(newOrder);
    setStep('confirmed');
  };

  const handleCloseAndReset = () => {
    setStep('shipping');
    setFormError(null);
    setConfirmedOrder(null);
    onClose();
  };

  const renderPaymentIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'instapay':
        return <Smartphone className="w-4 h-4 text-[color:var(--accent)]" />;
      case 'wallet':
        return <Wallet className="w-4 h-4 text-[color:var(--accent)]" />;
      case 'card':
        return <CreditCard className="w-4 h-4 text-[color:var(--accent)]" />;
      case 'valu':
        return <CalendarClock className="w-4 h-4 text-[color:var(--accent)]" />;
      case 'cod':
        return <Truck className="w-4 h-4 text-[color:var(--accent)]" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2B2622]/50 backdrop-blur-[4px]"
      onClick={handleCloseAndReset}
    >
      <div
        className="w-full max-w-[920px] max-h-[92vh] overflow-y-auto lume-scroll bg-[color:var(--section)] rounded-2xl shadow-2xl border border-[color:var(--line)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-6 py-5 border-b border-[color:var(--line)] flex items-center justify-between gap-4 sticky top-0 bg-[color:var(--section)] z-10">
          <div className="flex items-center gap-3">
            {step === 'payment' && (
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setStep('shipping');
                }}
                aria-label="العودة لبيانات الشحن"
                className="w-9 h-9 rounded-full border border-[color:var(--line)] flex items-center justify-center hover:border-[color:var(--ink)] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="font-ruqaa text-[26px] sm:text-[30px] leading-none text-[color:var(--ink)]">
                {step === 'shipping' && 'بيانات التوصيل داخل مصر'}
                {step === 'payment' && 'اختاري طريقة الدفع بالجنيه المصري'}
                {step === 'confirmed' && 'تم تأكيد طلبك بنجاح'}
              </h2>
              {step !== 'confirmed' && (
                <p className="text-[12px] text-[color:var(--ink2)] mt-1">
                  {step === 'shipping' ? 'الخطوة ١ من ٢ · العنوان والمحافظة' : 'الخطوة ٢ من ٢ · الدفع الآمن'}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="إغلاق نافذة الدفع"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[color:var(--ink)] hover:bg-[#2B2622]/6 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 3: Confirmed Receipt */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="p-6 sm:p-10 max-w-[600px] mx-auto text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-900/10 text-emerald-800 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <p className="text-[12px] font-semibold tracking-[0.14em] text-[color:var(--accent)]">
              إيصال الطلب الإلكتروني · دار لومي
            </p>
            <h3 className="font-ruqaa text-[34px] text-[color:var(--ink)] mt-2">
              شكراً لثقتك يا {confirmedOrder.customerName.split(' ')[0]}
            </h3>
            <p className="text-[14px] text-[color:var(--ink2)] mt-2 leading-[1.7]">
              تم تسجيل طلبك رقم{' '}
              <strong className="text-[color:var(--ink)] tabular-nums">
                #{confirmedOrder.orderNumber}
              </strong>{' '}
              وسيصلك إلى {confirmedOrder.governorateName} ({confirmedOrder.eta}).
            </p>

            <div className="mt-6 text-right bg-white rounded-xl border border-[color:var(--line)] p-5 space-y-3 text-[13.5px]">
              <div className="flex justify-between">
                <span className="text-[color:var(--ink2)]">رقم الهاتف للتواصل</span>
                <span className="font-medium tabular-nums" dir="ltr">
                  {confirmedOrder.phone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[color:var(--ink2)]">طريقة الدفع</span>
                <span className="font-medium text-[color:var(--ink)]">
                  {confirmedOrder.paymentTitle}
                </span>
              </div>
              <div className="border-t border-[color:var(--line)] pt-3 space-y-1.5">
                {confirmedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-[13px]">
                    <span className="text-[color:var(--ink2)]">
                      {it.name} ({it.variantLabel}) × {it.quantity}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatEgp(it.priceEgp * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-[color:var(--line)] pt-3 space-y-1">
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-800 text-[13px]">
                    <span>قيمة الخصم</span>
                    <span className="tabular-nums">- {formatEgp(confirmedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[color:var(--ink2)] text-[13px]">
                  <span>رسوم الشحن</span>
                  <span>
                    {confirmedOrder.shipping === 0 ? 'مجاني' : formatEgp(confirmedOrder.shipping)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-[16px] font-semibold text-[color:var(--ink)]">
                  <span>الإجمالي النهائي</span>
                  <span className="tabular-nums">{formatEgp(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseAndReset}
              className="mt-7 h-12 px-9 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[14.5px] font-medium transition-colors cursor-pointer"
            >
              العودة إلى متجر لومي
            </button>
          </div>
        ) : (
          /* Two-column layout: Form + Order Summary */
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
            {/* Form Column */}
            <div className="p-6 sm:p-8">
              {formError && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]"
                >
                  {formError}
                </div>
              )}

              {step === 'shipping' ? (
                <form onSubmit={handleContinueToPayment} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[color:var(--ink)] mb-1.5">
                        الاسم بالكامل
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="مثال: سلمى أحمد محمد"
                        className="w-full h-11 px-4 rounded-xl border border-[color:var(--line)] bg-white text-[14px] focus:outline-none focus:border-[color:var(--ink)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[color:var(--ink)] mb-1.5">
                        رقم الموبايل المصري
                      </label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="010 1234 5678"
                        className="w-full h-11 px-4 rounded-xl border border-[color:var(--line)] bg-white text-[14px] text-right focus:outline-none focus:border-[color:var(--ink)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[color:var(--ink)] mb-1.5">
                      المحافظة
                    </label>
                    <select
                      value={governorateId}
                      onChange={(e) => setGovernorateId(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl border border-[color:var(--line)] bg-white text-[14px] focus:outline-none focus:border-[color:var(--ink)]"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} — {g.eta} ({afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP ? 'شحن مجاني' : formatEgp(g.shippingEgp)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[color:var(--ink)] mb-1.5">
                      العنوان بالتفصيل
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="الحي / المنطقة، اسم الشارع، رقم العمارة والدور والشقة"
                      className="w-full h-11 px-4 rounded-xl border border-[color:var(--line)] bg-white text-[14px] focus:outline-none focus:border-[color:var(--ink)]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[color:var(--ink)] mb-1.5">
                      ملاحظات للمندوب أو رسالة إهداء (اختياري)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="مثال: الاتصال قبل الوصول بنصف ساعة"
                      className="w-full p-3.5 rounded-xl border border-[color:var(--line)] bg-white text-[14px] focus:outline-none focus:border-[color:var(--ink)] resize-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full h-12 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[14.5px] font-medium transition-colors cursor-pointer"
                    >
                      المتابعة لاختيار طريقة الدفع
                    </button>
                  </div>
                </form>
              ) : (
                /* Step 2: Egyptian Payment Options */
                <form onSubmit={handleCompleteOrder} className="space-y-4">
                  <div className="space-y-2.5">
                    {PAYMENT_METHODS.map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <div
                          key={method.id}
                          className={`rounded-xl border transition-colors ${
                            active
                              ? 'border-[color:var(--ink)] bg-white'
                              : 'border-[color:var(--line)] bg-white/55 hover:bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentMethod(method.id);
                              setFormError(null);
                            }}
                            className="w-full p-4 text-right flex items-start gap-3.5 cursor-pointer"
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                active
                                  ? 'border-[color:var(--ink)]'
                                  : 'border-[color:var(--ink2)]/40'
                              }`}
                            >
                              {active && (
                                <span className="w-2 h-2 rounded-full bg-[color:var(--ink)]" />
                              )}
                            </span>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-2 text-[14.5px] font-semibold text-[color:var(--ink)]">
                                  {renderPaymentIcon(method.id)}
                                  {method.title}
                                </span>
                                <span className="text-[11.5px] font-medium text-[color:var(--accent)] whitespace-nowrap">
                                  {method.badge}
                                </span>
                              </div>
                              <p className="text-[12.5px] text-[color:var(--ink2)] mt-1 leading-[1.5]">
                                {method.subtitle}
                              </p>
                            </div>
                          </button>

                          {/* Dynamic sub-form per Egyptian payment method */}
                          {active && method.id === 'instapay' && (
                            <div className="px-4 pb-4 pt-1 border-t border-[color:var(--line)] space-y-3">
                              <div className="p-3 rounded-lg bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2 text-[13px]">
                                <div>
                                  <span className="text-[color:var(--ink2)] block text-[11.5px]">
                                    عنوان إنستا باي الرسمي (IPA)
                                  </span>
                                  <strong className="font-mono text-[color:var(--ink)]" dir="ltr">
                                    lume.egypt@instapay
                                  </strong>
                                </div>
                                <button
                                  type="button"
                                  onClick={handleCopyIpa}
                                  className="h-8 px-3 rounded-full border border-[color:var(--line)] bg-white text-[12px] font-medium flex items-center gap-1.5 hover:border-[color:var(--ink)] cursor-pointer"
                                >
                                  {copiedIpa ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                                      <span>تم النسخ</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>نسخ العنوان</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <div>
                                <label className="block text-[12px] text-[color:var(--ink2)] mb-1">
                                  رقم العملية المرجعي بعد التحويل (أو اتركيه فارغاً للتأكيد عبر واتساب)
                                </label>
                                <input
                                  type="text"
                                  dir="ltr"
                                  value={instaPayRef}
                                  onChange={(e) => setInstaPayRef(e.target.value)}
                                  placeholder="IPN-2026-XXXXXX"
                                  className="w-full h-10 px-3.5 rounded-lg border border-[color:var(--line)] bg-white text-[13px] text-right focus:outline-none focus:border-[color:var(--ink)]"
                                />
                              </div>
                            </div>
                          )}

                          {active && method.id === 'wallet' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[color:var(--line)] space-y-3">
                              <div className="flex flex-wrap gap-2">
                                {(
                                  [
                                    { id: 'vodafone', label: 'فودافون كاش' },
                                    { id: 'etisalat', label: 'اتصالات كاش' },
                                    { id: 'orange', label: 'أورنج كاش' },
                                    { id: 'we', label: 'WE Pay' },
                                  ] as const
                                ).map((w) => (
                                  <button
                                    key={w.id}
                                    type="button"
                                    onClick={() => setWalletProvider(w.id)}
                                    className={`h-8 px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                                      walletProvider === w.id
                                        ? 'bg-[color:var(--ink)] text-white'
                                        : 'border border-[color:var(--line)] text-[color:var(--ink)]'
                                    }`}
                                  >
                                    {w.label}
                                  </button>
                                ))}
                              </div>
                              <div>
                                <label className="block text-[12px] text-[color:var(--ink2)] mb-1">
                                  رقم المحفظة الإلكترونية
                                </label>
                                <input
                                  type="tel"
                                  dir="ltr"
                                  value={walletNumber}
                                  onChange={(e) => setWalletNumber(e.target.value)}
                                  placeholder="010 1234 5678"
                                  className="w-full h-10 px-3.5 rounded-lg border border-[color:var(--line)] bg-white text-[13.5px] text-right focus:outline-none focus:border-[color:var(--ink)]"
                                />
                              </div>
                            </div>
                          )}

                          {active && method.id === 'card' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[color:var(--line)] space-y-3">
                              <div className="flex items-center justify-between text-[11.5px] text-[color:var(--ink2)]">
                                <span>الشبكة المدعومة</span>
                                <span className="font-medium text-[color:var(--ink)]">
                                  {detectCardNetwork(cardNumber)}
                                </span>
                              </div>
                              <input
                                type="text"
                                value={cardHolder}
                                onChange={(e) => setCardHolder(e.target.value)}
                                placeholder="الاسم المكتوب على البطاقة"
                                className="w-full h-10 px-3.5 rounded-lg border border-[color:var(--line)] bg-white text-[13px] focus:outline-none focus:border-[color:var(--ink)]"
                              />
                              <input
                                type="text"
                                dir="ltr"
                                inputMode="numeric"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                placeholder="5078 1234 5678 9010"
                                className="w-full h-10 px-3.5 rounded-lg border border-[color:var(--line)] bg-white text-[13.5px] font-mono text-right focus:outline-none focus:border-[color:var(--ink)]"
                              />
                              <div className="grid grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  dir="ltr"
                                  inputMode="numeric"
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                                  placeholder="MM/YY"
                                  className="w-full h-10 px-3.5 rounded-lg border border-[color:var(--line)] bg-white text-[13.5px] font-mono text-right focus:outline-none focus:border-[color:var(--ink)]"
                                />
                                <input
                                  type="password"
                                  dir="ltr"
                                  inputMode="numeric"
                                  maxLength={4}
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                                  placeholder="CVV"
                                  className="w-full h-10 px-3.5 rounded-lg border border-[color:var(--line)] bg-white text-[13.5px] font-mono text-right focus:outline-none focus:border-[color:var(--ink)]"
                                />
                              </div>
                            </div>
                          )}

                          {active && method.id === 'valu' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[color:var(--line)] space-y-3">
                              <div className="flex flex-wrap gap-2">
                                {(
                                  [
                                    { id: 'valu', label: 'فاليو (valU)' },
                                    { id: 'souhoola', label: 'سهولة' },
                                    { id: 'sympl', label: 'سيمبل (Sympl)' },
                                  ] as const
                                ).map((p) => (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setInstallmentProvider(p.id)}
                                    className={`h-8 px-3.5 rounded-full text-[12px] font-medium cursor-pointer ${
                                      installmentProvider === p.id
                                        ? 'bg-[color:var(--ink)] text-white'
                                        : 'border border-[color:var(--line)] text-[color:var(--ink)]'
                                    }`}
                                  >
                                    {p.label}
                                  </button>
                                ))}
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {([3, 6, 12] as const).map((m) => (
                                  <button
                                    key={m}
                                    type="button"
                                    onClick={() => setInstallmentMonths(m)}
                                    className={`p-2.5 rounded-lg border text-center cursor-pointer transition-colors ${
                                      installmentMonths === m
                                        ? 'border-[color:var(--ink)] bg-[#FAF9F6]'
                                        : 'border-[color:var(--line)]'
                                    }`}
                                  >
                                    <span className="block text-[12px] font-semibold text-[color:var(--ink)]">
                                      {m} أشهر
                                    </span>
                                    <span className="block text-[11.5px] text-[color:var(--accent)] tabular-nums mt-0.5">
                                      {formatEgp(Math.ceil(total / m))} / شهر
                                    </span>
                                  </button>
                                ))}
                              </div>
                              <input
                                type="tel"
                                dir="ltr"
                                value={installmentPhone}
                                onChange={(e) => setInstallmentPhone(e.target.value)}
                                placeholder="رقم الموبايل المسجّل بحساب التقسيط"
                                className="w-full h-10 px-3.5 rounded-lg border border-[color:var(--line)] bg-white text-[13px] text-right focus:outline-none focus:border-[color:var(--ink)]"
                              />
                            </div>
                          )}

                          {active && method.id === 'cod' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[color:var(--line)] text-[12.5px] text-[color:var(--ink2)] leading-[1.6]">
                              تأكدي من تواجدك في العنوان المسجّل خلال ({selectedGov.eta}). يمكنك الدفع نقداً أو ببطاقة بنكية مع المندوب بمبلغ{' '}
                              <strong className="text-[color:var(--ink)] tabular-nums">
                                {formatEgp(total)}
                              </strong>{' '}
                              بدون أي مصاريف إضافية.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[14.5px] font-medium transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>تأكيد الطلب الآن · {formatEgp(total)}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Sticky Order Summary Sidebar */}
            <aside className="p-6 bg-[#F3F0EB] border-t lg:border-t-0 lg:border-r border-[color:var(--line)] flex flex-col justify-between">
              <div>
                <h3 className="font-ruqaa text-[22px] text-[color:var(--ink)] mb-4">
                  ملخص الطلب
                </h3>
                <div className="space-y-3 max-h-[260px] overflow-y-auto lume-scroll pl-1">
                  {items.map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-3 text-[13px]">
                      <div className="min-w-0">
                        <p className="font-medium text-[color:var(--ink)] truncate">
                          {item.product.name} {item.product.accentWord}
                        </p>
                        <p className="text-[11.5px] text-[color:var(--ink2)]">
                          {item.variant.label} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-medium text-[color:var(--ink)] tabular-nums shrink-0">
                        {formatEgp(item.variant.priceEgp * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-[color:var(--line)] space-y-2 text-[13px]">
                  <div className="flex justify-between text-[color:var(--ink2)]">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{formatEgp(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-800">
                      <span>الخصم ({promoCode})</span>
                      <span className="tabular-nums">- {formatEgp(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[color:var(--ink2)]">
                    <span>الشحن ({selectedGov.name})</span>
                    <span className="tabular-nums">
                      {shipping === 0 ? 'مجاني' : formatEgp(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-3 border-t border-[color:var(--line)] text-[color:var(--ink)]">
                    <span className="font-semibold">الإجمالي</span>
                    <span className="text-[20px] font-semibold tabular-nums">
                      {formatEgp(total)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-6 text-[11.5px] text-[color:var(--ink2)] leading-[1.6]">
                التوصيل المتوقع إلى {selectedGov.name}: {selectedGov.eta}. جميع المدفوعات بالجنيه المصري ومحمية بتشفير كامل.
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
