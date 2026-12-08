export const STORY_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_134132_d3de16a4-fdab-4668-9179-1389e5a59bef.mp4';

const RAW_HERO_STILL_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115638_b8a8604f-1e8e-4fd0-8b71-5528cf5c26b5.png';

export const HERO_POSTER_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(RAW_HERO_STILL_URL)}&w=1920&q=85`;
export const HERO_CARD_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(RAW_HERO_STILL_URL)}&w=2048&q=85`;

export type ProductCategory = 'all' | 'hand-care' | 'body-care' | 'oils' | 'gift-sets';

export interface ProductVariant {
  id: string;
  label: string;
  priceEgp: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  accentWord: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  shortDesc: string;
  fullDesc: string;
  priceEgp: number;
  compareAtEgp?: number;
  sizeLabel: string;
  image: string;
  isHeroCrop?: boolean;
  noteTag?: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  benefits: string[];
}

export const CATEGORY_TABS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'جميع المنتجات' },
  { id: 'hand-care', label: 'العناية باليدين' },
  { id: 'body-care', label: 'العناية بالجسم' },
  { id: 'oils', label: 'الزيوت والسيروم' },
  { id: 'gift-sets', label: 'مجموعات الهدايا' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'lume-jasmine-hand-cream',
    name: 'كريم لومي',
    accentWord: 'بالياسمين',
    category: 'hand-care',
    categoryLabel: 'كريم لليدين والجسم',
    shortDesc: 'كريم فاخر بخلاصة الياسمين الأبيض وزبدة الشيا لترطيب عميق ونعومة حريرية تدوم طوال اليوم.',
    fullDesc:
      'تركيبة لؤلؤية ناعمة غنية بخلاصة أزهار الياسمين المصري الأبيض وزبدة الشيا النقية. تمتصها البشرة في ثوانٍ لتمنح اليدين والمعصمين ترطيباً مخملياً دون أي أثر دهني، مع عبير هادئ يرافقك لساعات.',
    priceEgp: 580,
    sizeLabel: '٧٥ مل',
    image: HERO_CARD_URL,
    isHeroCrop: true,
    noteTag: 'الأكثر مبيعاً',
    variants: [
      { id: '75ml', label: '٧٥ مل (الحجم القياسي)', priceEgp: 580 },
      { id: '150ml', label: '١٥٠ مل (حجم عائلي)', priceEgp: 980 },
    ],
    specs: [
      { label: 'المكوّن الرئيسي', value: 'خلاصة الياسمين الأبيض، زبدة الشيا النقية' },
      { label: 'القوام', value: 'كريم لؤلؤي خفيف وحريري سريع الامتصاص' },
      { label: 'الاستخدام', value: 'لليدين والمعصمين والمناطق الجافة بالجسم' },
      { label: 'العبوة', value: 'أنبوب فاخر قابل لإعادة التدوير، ٧٥ مل' },
    ],
    benefits: [
      'يُعيد المرونة الفورية للبشرة الجافة والمجهدة',
      'خالي من البارابين والزيوت المعدنية ومناسب للبشرة الحساسة',
      'عطر ياسمين أبيض طبيعي مستخلص بالتقطير البارد',
    ],
  },
  {
    id: 'lume-velvet-body-lotion',
    name: 'لوشن لومي',
    accentWord: 'للجسم واللؤلؤ',
    category: 'body-care',
    categoryLabel: 'لوشن مرطب للجسم',
    shortDesc: 'لوشن حريري بخلاصة الياسمين وزيت اللوز الحلو يمنح الجسم إشراقة لؤلؤية وملمساً مخملياً.',
    fullDesc:
      'لوشن يومي فاخر بتركيبة متوازنة تجمع بين مستخلص الياسمين الأبيض وزيت اللوز الحلو وفيتامين هـ. ينساب بنعومة بعد الاستحمام ليحبس الرطوبة داخل البشرة لمدة ٢٤ ساعة بعبير أنثوي ناعم.',
    priceEgp: 790,
    sizeLabel: '٢٥٠ مل',
    image: '/src/assets/images/lume_body_lotion_1796756373331.jpg',
    noteTag: 'إصدار جديد',
    variants: [
      { id: '250ml', label: '٢٥٠ مل (عبوة بمضخة ذهبية)', priceEgp: 790 },
      { id: '400ml', label: '٤٠٠ مل (حجم السبا)', priceEgp: 1120 },
    ],
    specs: [
      { label: 'المكوّن الرئيسي', value: 'الياسمين الأبيض، زيت اللوز الحلو، فيتامين هـ' },
      { label: 'القوام', value: 'حليب مرطب خفيف يذوب فور ملامسة البشرة' },
      { label: 'الاستخدام', value: 'كامل الجسم بعد الاستحمام صباحاً أو مساءً' },
      { label: 'العبوة', value: 'زجاجة لؤلؤية بمضخة ذهبية، ٢٥٠ مل' },
    ],
    benefits: [
      'ترطيب متواصل حتى ٢٤ ساعة دون لزوجة',
      'يمنح البشرة توهجاً لؤلؤياً صحياً وطبيعياً',
      'مناسب لجميع أنواع البشرة خاصة الجافة والعادية',
    ],
  },
  {
    id: 'lume-golden-cuticle-oil',
    name: 'إكسير لومي',
    accentWord: 'للأظافر واليدين',
    category: 'oils',
    categoryLabel: 'زيت مغذي للأظافر',
    shortDesc: 'زيت نباتي ذهبي بقطّارة دقيقة يقوّي الأظافر ويرطّب الجلد المحيط بها بلمسة واحدة.',
    fullDesc:
      'مزيج نباتي نقي من زيت الجوجوبا الذهبي وزيت الأرجان ومنقوع بتلات الياسمين. صُمم بقطّارة زجاجية فاخرة لتغذية محيط الأظافر الضعيفة والمتشققة ومنح اليدين لمسة نهائية صحية ومشرقة.',
    priceEgp: 460,
    sizeLabel: '٣٠ مل',
    image: '/src/assets/images/lume_cuticle_oil_1796756372281.jpg',
    variants: [
      { id: '30ml', label: '٣٠ مل (زجاجة بقطّارة ذهبية)', priceEgp: 460 },
    ],
    specs: [
      { label: 'المكوّن الرئيسي', value: 'زيت الجوجوبا الذهبي، منقوع الياسمين، زيت الأرجان' },
      { label: 'القوام', value: 'زيت جاف حريري لا يترك أثراً دهنياً' },
      { label: 'الاستخدام', value: 'قطرة على كل ظفر مع تدليك لطيف يومياً' },
      { label: 'العبوة', value: 'زجاج مصنفر بغطاء ذهبي وقطّارة، ٣٠ مل' },
    ],
    benefits: [
      'يقوّي الأظافر الهشة ويحميها من التكسر والتقشّر',
      'ينعّم الجلد الجاف حول الأظافر من الأسبوع الأول',
      'امتصاص سريع يسمح باستخدامه في أي وقت باليوم',
    ],
  },
  {
    id: 'lume-whipped-body-butter',
    name: 'زبدة لومي',
    accentWord: 'المخملية بالشيا',
    category: 'body-care',
    categoryLabel: 'زبدة ترطيب عميق',
    shortDesc: 'زبدة مخفوقة غنية بشمع العسل وزبدة الشيا والياسمين للعناية الفائقة بالبشرة شديدة الجفاف.',
    fullDesc:
      'قوام غني مخفوق كالحرير يذوب بحرارة الجسم ليغلف البشرة بطبقة واقية من الترطيب العميق. مثالية لفصل الشتاء والمناطق شديدة الجفاف كالمرفقين والركبتين والكعبين.',
    priceEgp: 690,
    sizeLabel: '٢٠٠ جم',
    image: '/src/assets/images/lume_body_butter_1796756380056.jpg',
    variants: [
      { id: '200g', label: '٢٠٠ جم (عبوة خزفية بغطاء ذهبي)', priceEgp: 690 },
    ],
    specs: [
      { label: 'المكوّن الرئيسي', value: 'زبدة الشيا الخام، خلاصة الياسمين، السكوالان النباتي' },
      { label: 'القوام', value: 'زبدة مخفوقة غنية تذوب بنعومة على الجلد' },
      { label: 'الاستخدام', value: 'الجسم والمناطق شديدة الجفاف قبل النوم' },
      { label: 'العبوة', value: 'برطمان لؤلؤي مطفي بغطاء معدني ذهبي، ٢٠٠ جم' },
    ],
    benefits: [
      'إصلاح عميق لحاجز البشرة وتهدئة الاحمرار والجفاف',
      'رائحة ياسمين دافئة تساعد على الاسترخاء المسائي',
      'تركيز عالٍ من الدهون النباتية المغذية دون إغلاق المسام',
    ],
  },
  {
    id: 'lume-botanical-hand-wash',
    name: 'غسول لومي',
    accentWord: 'الحريري لليدين',
    category: 'hand-care',
    categoryLabel: 'غسول نباتي لليدين',
    shortDesc: 'غسول لطيف خالٍ من السلفات ينظف اليدين بعمق ويتركهما ناعمتين ومعطرتين بالياسمين والشاي الأبيض.',
    fullDesc:
      'الخطوة الأولى في طقوس لومي للعناية باليدين. غسول نباتي ناعم برغوة كريمية لطيفة غنية بالجلسرين النباتي وخلاصة الياسمين والشاي الأبيض، ينظّف اليدين دون تجريدهما من زيوتهما الطبيعية.',
    priceEgp: 520,
    sizeLabel: '٣٠٠ مل',
    image: '/src/assets/images/lume_hand_wash_1796756376535.jpg',
    variants: [
      { id: '300ml', label: '٣٠٠ مل (زجاجة بمضخة)', priceEgp: 520 },
      { id: '500ml', label: '٥٠٠ مل (عبوة إعادة التعبئة)', priceEgp: 740 },
    ],
    specs: [
      { label: 'المكوّن الرئيسي', value: 'خلاصة الياسمين، الشاي الأبيض، الجلسرين النباتي' },
      { label: 'القوام', value: 'جل لؤلؤي يتحول لرغوة ناعمة وغنية' },
      { label: 'الاستخدام', value: 'الغسل اليومي لليدين مع الحفاظ على الرطوبة' },
      { label: 'العبوة', value: 'زجاج مصنفر بمضخة ذهبية، ٣٠٠ مل' },
    ],
    benefits: [
      'خالٍ تماماً من السلفات القاسية والصابون المجفف',
      'يحافظ على توازن درجة حموضة البشرة pH 5.5',
      'قطعة أنيقة تزين حوض المنزل بعبير فاخر',
    ],
  },
  {
    id: 'lume-royal-gift-set',
    name: 'مجموعة لومي',
    accentWord: 'الملكية للهدايا',
    category: 'gift-sets',
    categoryLabel: 'صندوق هدايا متكامل',
    shortDesc: 'صندوق كتاني فاخر يضم كريم الياسمين وإكسير الأظافر وبلسم الشفاه — هدية مثالية بسعر خاص.',
    fullDesc:
      'طقوس لومي الكاملة في صندوق هدايا فاخر من الكتان العاجي بحواف ذهبية ناعمة. يحتوي على كريم الياسمين لليدين، إكسير الأظافر الذهبي، وبلسم الياسمين المرطب — مع بطاقة إهداء مكتوبة بعناية.',
    priceEgp: 1450,
    compareAtEgp: 1690,
    sizeLabel: '٣ قطع فاخرة',
    image: '/src/assets/images/lume_gift_set_1796756378330.jpg',
    noteTag: 'وفّر ٢٤٠ ج.م',
    variants: [
      { id: 'classic-box', label: 'صندوق الكتان العاجي (٣ قطع)', priceEgp: 1450 },
      { id: 'gift-wrapped', label: 'تغليف هدايا فاخر مع بطاقة إهداء', priceEgp: 1520 },
    ],
    specs: [
      { label: 'محتويات الصندوق', value: 'كريم اليدين + إكسير الأظافر + بلسم الياسمين' },
      { label: 'التغليف', value: 'صندوق كتان عاجي فاخر بحواف ذهبية' },
      { label: 'الاستخدام', value: 'روتين متكامل للعناية اليومية أو كهدية راقية' },
      { label: 'الشحن', value: 'مؤهلة للشحن المجاني السريع لجميع المحافظات' },
    ],
    benefits: [
      'توفير ١٥٪ مقارنة بشراء كل منتج منفرداً',
      'تشمل بطاقة إهداء أنيقة قابلة لتخصيص الرسالة',
      'شحن مجاني فوري إلى جميع محافظات مصر',
    ],
  },
];

export interface GovernorateOption {
  id: string;
  name: string;
  shippingEgp: number;
  eta: string;
}

export const EGYPT_GOVERNORATES: GovernorateOption[] = [
  { id: 'cairo', name: 'القاهرة', shippingEgp: 65, eta: 'خلال ٢٤ – ٤٨ ساعة' },
  { id: 'giza', name: 'الجيزة', shippingEgp: 65, eta: 'خلال ٢٤ – ٤٨ ساعة' },
  { id: 'alexandria', name: 'الإسكندرية', shippingEgp: 80, eta: 'خلال ٢ – ٣ أيام عمل' },
  { id: 'delta', name: 'محافظات الدلتا (المنصورة، طنطا، الزقازيق، إلخ)', shippingEgp: 85, eta: 'خلال ٢ – ٣ أيام عمل' },
  { id: 'canal', name: 'مدن القناة (الإسماعيلية، بورسعيد، السويس)', shippingEgp: 85, eta: 'خلال ٢ – ٣ أيام عمل' },
  { id: 'upper', name: 'محافظات الصعيد (المنيا، أسيوط، سوهاج، الأقصر، أسوان)', shippingEgp: 110, eta: 'خلال ٣ – ٤ أيام عمل' },
  { id: 'redsea', name: 'البحر الأحمر وجنوب سيناء (الغردقة، شرم الشيخ)', shippingEgp: 115, eta: 'خلال ٣ – ٤ أيام عمل' },
];

export const FREE_SHIPPING_THRESHOLD_EGP = 1000;

export type PaymentMethodId = 'instapay' | 'wallet' | 'card' | 'valu' | 'cod';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  badge: string;
}

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'instapay',
    title: 'إنستا باي (InstaPay)',
    subtitle: 'تحويل بنكي لحظي مجاني بالجنيه المصري على عنوان لومي الرسمي',
    badge: 'فوري ومجاني',
  },
  {
    id: 'wallet',
    title: 'المحافظ الإلكترونية المصرية',
    subtitle: 'فودافون كاش · اتصالات كاش · أورنج كاش · WE Pay',
    badge: 'محافظ الجوال',
  },
  {
    id: 'card',
    title: 'بطاقة بنكية (ميزة · فيزا · ماستركارد)',
    subtitle: 'دفع آمن ومشفّر بجميع البطاقات الصادرة من البنوك المصرية',
    badge: 'دفع إلكتروني',
  },
  {
    id: 'valu',
    title: 'تقسيط بدون فوائد (فاليو · سهولة · سيمبل)',
    subtitle: 'قسّط مشترياتك على ٣ أو ٦ أو ١٢ شهراً بالجنيه المصري',
    badge: 'تقسيط ميسّر',
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    subtitle: 'ادفع نقداً أو بالبطاقة عند استلام الطلب من المندوب — بدون رسوم إضافية',
    badge: 'الأكثر طلباً',
  },
];

export const PROMO_CODES: Record<string, { discountPercent: number; label: string }> = {
  LUME10: { discountPercent: 10, label: 'خصم ١٠٪ ترحيبي' },
  JASMINE15: { discountPercent: 15, label: 'خصم ١٥٪ على مجموعة الياسمين' },
};

export function formatEgp(amount: number): string {
  return `${Math.round(amount).toLocaleString('ar-EG')} ج.م`;
}
