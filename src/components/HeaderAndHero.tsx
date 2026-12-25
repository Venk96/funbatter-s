import { ShoppingBag } from "lucide-react";
import { SHOP_CONFIG } from "../config/shop";

interface HeaderAndHeroProps {
  totalItems: number;
  onOpenCart: () => void;
  onSelectCategory: (category: "all" | "plum-cake" | "cookies" | "desserts" | "hampers") => void;
}

export function HeaderAndHero({
  totalItems,
  onOpenCart,
  onSelectCategory,
}: HeaderAndHeroProps) {
  const scrollToMenu = (category?: "all" | "plum-cake" | "cookies" | "desserts" | "hampers") => {
    if (category) {
      onSelectCategory(category);
    }
    const el = document.getElementById("menu-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {/* Slim scrolling announcement strip (does not stay fixed so mobile viewport stays open) */}
      <div className="bg-[#3E2723] text-[#FFFBF5] text-xs font-medium tracking-wide text-center px-4 py-2">
        {SHOP_CONFIG.announcement}
        <span className="mx-2 text-[#D97706]" aria-hidden="true">·</span>
        {SHOP_CONFIG.seasonLabel}
      </div>

      {/* Compact single-row 3-zone sticky header */}
      <header className="sticky top-0 z-30 bg-[#FFFBF5]/95 backdrop-blur-md border-b border-[#EAE0D2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          {/* Zone 1: Single wordmark element */}
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#3E2723] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D97706] rounded-sm"
          >
            {SHOP_CONFIG.name}
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E5650]"
          >
            <button
              type="button"
              onClick={() => scrollToMenu("all")}
              className="hover:text-[#3E2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToMenu("plum-cake")}
              className="hover:text-[#3E2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Plum Cake
            </button>
            <button
              type="button"
              onClick={() => scrollToMenu("cookies")}
              className="hover:text-[#3E2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cookies
            </button>
            <button
              type="button"
              onClick={() => scrollToMenu("hampers")}
              className="hover:text-[#3E2723] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hampers
            </button>
            <a
              href="#order-info"
              className="hover:text-[#3E2723] transition-colors whitespace-nowrap shrink-0"
            >
              How to Order
            </a>
          </nav>

          {/* Zone 3: Single primary cart trigger */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart with ${totalItems} item${totalItems === 1 ? "" : "s"}`}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#3E2723] text-[#FFFBF5] hover:bg-[#2B1A17] active:scale-[0.98] transition-all flex items-center gap-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Cart</span>
            {totalItems > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-md bg-[#D97706] text-white text-xs font-semibold tabular-nums flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Editorial bakery hero split */}
      <section
        id="top"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-8 sm:pt-10 sm:pb-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-[#D97706] tracking-wide mb-2.5">
              {SHOP_CONFIG.subtitle}
              <span className="mx-2 text-[#CBBBA8]" aria-hidden="true">·</span>
              <span className="text-[#6E5650]">Artisanal Home Bakery</span>
            </p>

            <h1
              className="font-display text-[#3E2723] font-semibold tracking-tight leading-[1.08] mb-4"
              style={{
                fontSize: "clamp(2.1rem, 4.4vw, 3.5rem)",
                textWrap: "balance",
              }}
            >
              Small-batch festive bakes, warm from our kitchen.
            </h1>

            <p className="text-[15px] sm:text-base text-[#6E5650] leading-relaxed max-w-[56ch] mb-6">
              Explore our 2026 Christmas plum cakes, assorted cookie box, individual dessert tins, and festive Diwali hamper. Pick your variants and place your order in one tap on WhatsApp.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => scrollToMenu("all")}
                className="min-h-[46px] px-6 rounded-xl bg-[#3E2723] text-[#FFFBF5] text-sm font-semibold hover:bg-[#2B1A17] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                Explore Menu
              </button>
              <button
                type="button"
                onClick={() => scrollToMenu("hampers")}
                className="min-h-[46px] px-5 rounded-xl bg-[#F8F0E3] text-[#3E2723] text-sm font-semibold hover:bg-[#EFE3D0] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                View Diwali Hamper
              </button>
            </div>

            {/* Quiet unboxed menu highlights */}
            <div className="mt-7 pt-5 border-t border-[#EAE0D2] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#6E5650]">
              <span>Plum Cake from <strong className="font-semibold text-[#3E2723] tabular-nums">₹175</strong></span>
              <span className="text-[#CBBBA8]" aria-hidden="true">·</span>
              <span>Dessert Tins at <strong className="font-semibold text-[#3E2723] tabular-nums">₹125</strong></span>
              <span className="text-[#CBBBA8]" aria-hidden="true">·</span>
              <span>Diwali Hamper at <strong className="font-semibold text-[#3E2723] tabular-nums">₹499</strong></span>
            </div>
          </div>

          {/* Authentic Funbatter's hero photography */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[390px] rounded-2xl overflow-hidden bg-[#F8F0E3] shadow-[0_8px_32px_rgba(62,39,35,0.08)]">
              <img
                src="/assets/products/plum-cake.jpg"
                alt="Funbatter's 2026 Christmas Plum Cake sliced on a wooden board"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2B1A17]/80 via-[#2B1A17]/35 to-transparent flex items-end p-5">
                <div className="text-[#FFFBF5]">
                  <p className="text-xs font-medium text-[#FCD34D]">2026 Signature Bake</p>
                  <p className="font-display text-lg font-semibold leading-snug">
                    Christmas Plum Cake · Alcoholic &amp; Non alcoholic
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
