import { useCallback, useEffect, useRef, useState } from 'react';
import { CartDrawer, CartItem, SavedOrder } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CollectionSection } from './components/CollectionSection';
import { Navbar } from './components/Navbar';
import { ProductQuickView } from './components/ProductQuickView';
import { SignatureShopSection } from './components/SignatureShopSection';
import { Product, PRODUCTS, ProductVariant } from './data/products';
import { StoryStage } from './components/StoryStage';

const CART_STORAGE_KEY = 'lume_egypt_cart_v1';
const ORDERS_STORAGE_KEY = 'lume_egypt_orders_v1';

const SIGNATURE_PRODUCT = PRODUCTS[0];

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { productId: string; variantId: string; quantity: number }[];
      if (Array.isArray(parsed)) {
        const hydrated: CartItem[] = [];
        for (const entry of parsed) {
          const prod = PRODUCTS.find((p) => p.id === entry.productId);
          if (!prod) continue;
          const variant = prod.variants.find((v) => v.id === entry.variantId) || prod.variants[0];
          if (entry.quantity > 0) {
            hydrated.push({
              key: `${prod.id}::${variant.id}`,
              product: prod,
              variant,
              quantity: entry.quantity,
            });
          }
        }
        return hydrated;
      }
    }
  } catch {
    // fallback to default
  }
  // Starts with 1 signature cream in the bag (badge starts at "1" per LUMÉ spec)
  return [
    {
      key: `${SIGNATURE_PRODUCT.id}::${SIGNATURE_PRODUCT.variants[0].id}`,
      product: SIGNATURE_PRODUCT,
      variant: SIGNATURE_PRODUCT.variants[0],
      quantity: 1,
    },
  ];
}

function loadSavedOrders(): SavedOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export default function App() {
  const storySectionRef = useRef<HTMLElement | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [savedOrders, setSavedOrders] = useState<SavedOrder[]>(loadSavedOrders);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [badgeBumpKey, setBadgeBumpKey] = useState(0);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  useEffect(() => {
    try {
      const compact = cartItems.map((i) => ({
        productId: i.product.id,
        variantId: i.variant.id,
        quantity: i.quantity,
      }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore storage quota
    }
  }, [cartItems]);

  const bagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      const key = `${product.id}::${variant.id}`;
      setCartItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { key, product, variant, quantity }];
      });
      setBadgeBumpKey((k) => k + 1);
      showToast(`أُضيف "${product.name} ${product.accentWord}" إلى حقيبتك`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const getScrollBehavior = (): ScrollBehavior =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  const handleJumpToTime = useCallback((seconds: number) => {
    const storyEl = storySectionRef.current;
    if (!storyEl) return;
    const storyTop = storyEl.offsetTop;
    const scrollable = Math.max(0, storyEl.offsetHeight - window.innerHeight);
    const targetY =
      seconds <= 0
        ? storyTop
        : storyTop + (0.015 + (0.97 * seconds) / 10) * scrollable;
    window.scrollTo({ top: targetY, behavior: getScrollBehavior() });
  }, []);

  const handleJumpToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
  }, []);

  const handleAddSignatureAndShop = useCallback(() => {
    handleAddToCart(SIGNATURE_PRODUCT, SIGNATURE_PRODUCT.variants[0], 1);
    handleJumpToSection('shop');
  }, [handleAddToCart, handleJumpToSection]);

  const handleOrderComplete = useCallback((order: SavedOrder) => {
    setSavedOrders((prev) => {
      const updated = [order, ...prev].slice(0, 12);
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    setCartItems([]);
    setPromoCode(null);
  }, []);

  return (
    <div className="min-h-screen bg-[color:var(--section)] text-[color:var(--ink)]">
      <Navbar
        bagCount={bagCount}
        badgeBumpKey={badgeBumpKey}
        onJumpToTime={handleJumpToTime}
        onJumpToSection={handleJumpToSection}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        <StoryStage
          storySectionRef={storySectionRef}
          onAddSignatureAndShop={handleAddSignatureAndShop}
          onJumpToTime={handleJumpToTime}
          onJumpToShop={() => handleJumpToSection('shop')}
        />

        <SignatureShopSection
          signatureProduct={SIGNATURE_PRODUCT}
          onAddToCart={(product, variant) => handleAddToCart(product, variant, 1)}
          onJumpToCollection={() => handleJumpToSection('collection')}
        />

        <CollectionSection
          products={PRODUCTS}
          onAddToCart={(product, variant) => handleAddToCart(product, variant, 1)}
          onSelectProduct={(product) => setQuickViewProduct(product)}
          onOpenCart={() => setIsCartOpen(true)}
        />
      </main>

      {/* Product Quick View Modal */}
      <ProductQuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-over Shopping Bag Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        promoCode={promoCode}
        savedOrders={savedOrders}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onApplyPromo={setPromoCode}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Multi-step Egyptian Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cartItems}
        promoCode={promoCode}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderComplete={handleOrderComplete}
      />

      {/* Subtle Add-to-Bag Feedback Toast */}
      {toastText && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 px-5 py-3 rounded-full bg-[color:var(--ink)] text-white text-[13px] shadow-lg"
        >
          <span>{toastText}</span>
          <button
            type="button"
            onClick={() => {
              setToastText(null);
              setIsCartOpen(true);
            }}
            className="text-[color:var(--gold)] font-medium underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            عرض الحقيبة
          </button>
        </div>
      )}
    </div>
  );
}
