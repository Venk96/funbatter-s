import { useEffect, useMemo, useState } from "react";
import { ArrowRight, MessageCircle, Search, ShoppingBag, X } from "lucide-react";
import { CartDrawer } from "./components/CartDrawer";
import { HeaderAndHero } from "./components/HeaderAndHero";
import { MenuCard } from "./components/MenuCard";
import { SHOP_CONFIG } from "./config/shop";
import {
  CATEGORIES,
  MENU_ITEMS,
  type CartItem,
  type CategoryId,
  type MenuItem,
  type MenuVariant,
  type QuickFilterId,
} from "./data/menu";
import { buildGeneralWhatsAppUrl, formatINR } from "./utils/whatsapp";

const CART_STORAGE_KEY = "funbatters_cart_v1";

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [quickFilter, setQuickFilter] = useState<QuickFilterId>("none");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [cartItems]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 1800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = (item: MenuItem, variant?: MenuVariant) => {
    const cartKey = variant ? `${item.id}::${variant.id}` : item.id;
    const unitPrice = variant ? variant.price : item.basePrice ?? 0;
    const weight = variant ? variant.weight : item.weightLabel;
    const variantLabel = variant?.label;

    setCartItems((prev) => {
      const existing = prev.find((c) => c.cartKey === cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          cartKey,
          itemId: item.id,
          name: item.name,
          image: item.image,
          variantLabel,
          weight,
          unitPrice,
          quantity: 1,
        },
      ];
    });

    setToastMessage(`Added ${item.name}${variant ? ` (${variant.weight})` : ""}`);
  };

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCartItems((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return MENU_ITEMS.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }

      if (quickFilter === "non-alcoholic" && !item.hasNonAlcoholicOption) {
        return false;
      }

      if (quickFilter === "giftable" && !item.isGiftable) {
        return false;
      }

      if (!query) return true;

      const searchableText = [
        item.name,
        item.description,
        item.categoryLabel,
        item.seasonTag,
        item.weightLabel,
        ...(item.variants?.map((v) => `${v.label} ${v.price}`) ?? []),
        ...(item.includedTreats?.map((t) => `${t.name} ${t.detail}`) ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [activeCategory, quickFilter, searchQuery]);

  const showFeaturedPlumCake =
    activeCategory === "all" &&
    quickFilter === "none" &&
    searchQuery.trim() === "" &&
    filteredItems.length > 1;

  const featuredItem = showFeaturedPlumCake
    ? filteredItems.find((item) => item.id === "christmas-plum-cake")
    : undefined;

  const gridItems = featuredItem
    ? filteredItems.filter((item) => item.id !== featuredItem.id)
    : filteredItems;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5] text-[#3E2723]">
      <HeaderAndHero
        totalItems={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setQuickFilter("none");
        }}
      />

      <main id="menu-section" className="flex-1 scroll-mt-16">
        {/* Category Filter Tabs & Search Toolbar (sticky on tablet/desktop to respect mobile sticky height cap) */}
        <div className="md:sticky md:top-14 z-20 bg-[#FFFBF5]/95 backdrop-blur-md border-y border-[#EAE0D2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              {/* Horizontal scrollable category pills */}
              <div
                role="tablist"
                aria-label="Menu categories"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5 md:pb-0"
              >
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category.id)}
                      className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#3E2723] text-[#FFFBF5] shadow-sm"
                          : "bg-[#F8F0E3] text-[#6E5650] hover:text-[#3E2723] hover:bg-[#EFE3D0]"
                      }`}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>

              {/* Search input */}
              <div className="relative md:w-64 shrink-0">
                <Search
                  className="w-4 h-4 text-[#8C7670] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bakes or flavors..."
                  aria-label="Search menu items"
                  className="w-full min-h-[40px] pl-10 pr-9 rounded-xl border border-[#EAE0D2] bg-white text-sm text-[#3E2723] placeholder:text-[#A5918B] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8C7670] hover:text-[#3E2723] absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Secondary quick filter toggles (grounded strictly in PDF/JPEG attributes) */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="text-xs text-[#8C7670] shrink-0">Filter:</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuickFilter((prev) =>
                      prev === "non-alcoholic" ? "none" : "non-alcoholic"
                    )
                  }
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    quickFilter === "non-alcoholic"
                      ? "border-[#D97706] bg-[#FEF3C7]/70 text-[#3E2723]"
                      : "border-[#EAE0D2] bg-white text-[#6E5650] hover:border-[#CBBBA8]"
                  }`}
                >
                  Non-Alcoholic Option
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setQuickFilter((prev) =>
                      prev === "giftable" ? "none" : "giftable"
                    )
                  }
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    quickFilter === "giftable"
                      ? "border-[#D97706] bg-[#FEF3C7]/70 text-[#3E2723]"
                      : "border-[#EAE0D2] bg-white text-[#6E5650] hover:border-[#CBBBA8]"
                  }`}
                >
                  Gift Boxes &amp; Hampers
                </button>
                {(quickFilter !== "none" || activeCategory !== "all" || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory("all");
                      setQuickFilter("none");
                      setSearchQuery("");
                    }}
                    className="min-h-[34px] px-2 text-xs font-medium text-[#D97706] hover:text-[#B45309] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <p className="text-xs text-[#8C7670] tabular-nums">
                {filteredItems.length} item{filteredItems.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>

        {/* Menu Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2723]">
              {activeCategory === "all"
                ? "Festive Menu"
                : CATEGORIES.find((c) => c.id === activeCategory)?.label}
            </h2>
            <p className="text-sm text-[#6E5650] mt-1">
              All items are freshly baked to order. Select sizes or variants before adding to your basket.
            </p>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-[0_2px_18px_rgba(62,39,35,0.05)]">
              <p className="font-display text-xl font-semibold text-[#3E2723] mb-1.5">
                No matching bakes found
              </p>
              <p className="text-sm text-[#6E5650] mb-5">
                Try clearing your search or switching back to the full menu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setQuickFilter("none");
                  setSearchQuery("");
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#3E2723] text-[#FFFBF5] text-sm font-semibold hover:bg-[#2B1A17] cursor-pointer"
              >
                Show Full Menu
              </button>
            </div>
          ) : (
            <div className="space-y-6 lg:space-y-8">
              {/* Featured horizontal card for Christmas Plum Cake when viewing full menu */}
              {featuredItem && (
                <MenuCard
                  item={featuredItem}
                  cartItems={cartItems}
                  onAddToCart={handleAddToCart}
                  onUpdateQuantity={handleUpdateQuantity}
                  horizontal
                />
              )}

              {/* Symmetric 2-column grid for remaining menu items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
                {gridItems.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    cartItems={cartItems}
                    onAddToCart={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* How to Order Section */}
        <section
          id="order-info"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-12 sm:pb-16 scroll-mt-20"
        >
          <div className="border-t border-[#EAE0D2] pt-10">
            <h2 className="font-display text-2xl font-semibold text-[#3E2723] mb-6">
              How Ordering Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div>
                <p className="text-xs font-semibold text-[#D97706] mb-1.5">01. Select Your Bakes</p>
                <p className="text-sm text-[#6E5650] leading-relaxed">
                  Pick your plum cake style and weight, add the assorted cookie box, dessert tins, or festive Diwali hamper to your basket.
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#D97706] mb-1.5">02. Choose Pickup or Delivery</p>
                <p className="text-sm text-[#6E5650] leading-relaxed">
                  Select Store Pickup or Local Delivery, pick your preferred slot, and include a custom gift message if you&apos;re sending a box.
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#D97706] mb-1.5">03. Confirm on WhatsApp &amp; UPI</p>
                <p className="text-sm text-[#6E5650] leading-relaxed">
                  Send your pre-filled order directly on WhatsApp. After confirming your slot, pay easily via UPI to <span className="font-mono text-xs text-[#3E2723]">{SHOP_CONFIG.upiId}</span>.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Boutique Footer */}
      <footer
        className={`border-t border-[#EAE0D2] bg-[#F8F0E3]/60 ${
          totalItems > 0 ? "pb-24" : "pb-8"
        } pt-8`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold text-[#3E2723]">
              {SHOP_CONFIG.name}
            </p>
            <p className="text-xs text-[#6E5650] mt-0.5">
              {SHOP_CONFIG.subtitle}
              <span className="mx-2 text-[#CBBBA8]" aria-hidden="true">·</span>
              {SHOP_CONFIG.announcement}
            </p>
            <p className="text-xs text-[#6E5650] mt-1">
              {SHOP_CONFIG.address}
            </p>
            <p className="text-xs text-[#8C7670] mt-1">
              UPI: <span className="font-mono">{SHOP_CONFIG.upiId}</span>
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            <a
              href={buildGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3E2723] hover:text-[#D97706] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
              Chat on WhatsApp
            </a>
            <p className="text-xs text-[#8C7670]">
              {SHOP_CONFIG.footerCredit}
            </p>
          </div>
        </div>
      </footer>

      {/* Add-to-cart subtle toast */}
      {toastMessage && !isCartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-40 px-4 py-2 rounded-xl bg-[#2B1A17] text-[#FFFBF5] text-xs font-medium shadow-lg whitespace-nowrap animate-toast pointer-events-none"
        >
          {toastMessage}
        </div>
      )}

      {/* Floating Bottom Cart Bar */}
      {totalItems > 0 && !isCartOpen && (
        <div className="fixed bottom-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-40">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full min-h-[54px] px-4 rounded-2xl bg-[#3E2723] text-[#FFFBF5] shadow-[0_10px_30px_rgba(43,26,23,0.28)] hover:bg-[#2B1A17] active:scale-[0.99] transition-all flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#D97706] text-white flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="text-left">
                <p className="text-xs text-[#E8DBD0] leading-tight tabular-nums">
                  {totalItems} item{totalItems === 1 ? "" : "s"} in cart
                </p>
                <p className="text-sm font-bold text-[#FFFBF5] tabular-nums leading-tight mt-0.5">
                  {formatINR(subtotal)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FCD34D] shrink-0 whitespace-nowrap">
              View Cart
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      )}

      {/* Slide-up Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
