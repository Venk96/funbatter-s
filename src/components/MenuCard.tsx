import { useState } from "react";
import { CakeSlice, Minus, Plus } from "lucide-react";
import type { CartItem, MenuItem, MenuVariant } from "../data/menu";
import { formatINR } from "../utils/whatsapp";

interface MenuCardProps {
  item: MenuItem;
  cartItems: CartItem[];
  onAddToCart: (item: MenuItem, variant?: MenuVariant) => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  horizontal?: boolean;
}

export function MenuCard({
  item,
  cartItems,
  onAddToCart,
  onUpdateQuantity,
  horizontal = false,
}: MenuCardProps) {
  const hasVariants = Boolean(item.variants && item.variants.length > 0);

  // Variant selection state for Christmas Plum Cake
  const [selectedGroup, setSelectedGroup] = useState<"Alcoholic" | "Non alcoholic">("Non alcoholic");
  const [selectedWeight, setSelectedWeight] = useState<string>("500 grams");
  const [showSecondaryPhoto, setShowSecondaryPhoto] = useState(false);
  const [imageError, setImageError] = useState(false);

  const activeVariant: MenuVariant | undefined = hasVariants
    ? item.variants!.find(
        (v) => v.group === selectedGroup && v.weight === selectedWeight
      ) ?? item.variants![0]
    : undefined;

  const activePrice = activeVariant ? activeVariant.price : item.basePrice ?? 0;
  const cartKey = activeVariant ? `${item.id}::${activeVariant.id}` : item.id;
  const existingInCart = cartItems.find((c) => c.cartKey === cartKey);

  // Weight options in clean ascending order for Plum Cake
  const availableWeights = hasVariants
    ? item.variants!
        .filter((v) => v.group === selectedGroup)
        .map((v) => v.weight)
    : [];

  const activeImageSrc =
    showSecondaryPhoto && item.secondaryImage ? item.secondaryImage : item.image;
  const activeImageAlt =
    showSecondaryPhoto && item.secondaryImageAlt
      ? item.secondaryImageAlt
      : item.imageAlt;

  return (
    <article
      className={`bg-white rounded-2xl shadow-[0_2px_18px_rgba(62,39,35,0.06)] hover:shadow-[0_10px_28px_rgba(62,39,35,0.10)] transition-all duration-200 overflow-hidden ${
        horizontal ? "flex flex-col lg:grid lg:grid-cols-12 lg:items-stretch" : "flex flex-col"
      }`}
    >
      {/* Uniform 4:3 photograph */}
      <div
        className={`relative w-full bg-[#F8F0E3] overflow-hidden ${
          horizontal ? "aspect-[4/3] lg:aspect-auto lg:col-span-5 lg:min-h-[360px]" : "aspect-[4/3]"
        }`}
      >
        {imageError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#8C7670] p-6 text-center">
            <CakeSlice className="w-9 h-9 text-[#D97706]" aria-hidden="true" />
            <span className="font-display text-lg text-[#3E2723]">{item.name}</span>
          </div>
        ) : (
          <img
            src={activeImageSrc}
            alt={activeImageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
          />
        )}

        {/* Interactive photo switcher exclusively for items with two authentic photos (Diwali Hamper) */}
        {item.secondaryImage && (
          <div
            role="group"
            aria-label="Hamper photo view"
            className="absolute bottom-3 left-3 inline-flex items-center p-1 rounded-lg bg-[#2B1A17]/80 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setShowSecondaryPhoto(false)}
              className={`min-h-[30px] px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                !showSecondaryPhoto
                  ? "bg-[#FFFBF5] text-[#3E2723]"
                  : "text-[#FFFBF5]/85 hover:text-white"
              }`}
            >
              Gift Box
            </button>
            <button
              type="button"
              onClick={() => setShowSecondaryPhoto(true)}
              className={`min-h-[30px] px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                showSecondaryPhoto
                  ? "bg-[#FFFBF5] text-[#3E2723]"
                  : "text-[#FFFBF5]/85 hover:text-white"
              }`}
            >
              Inside View
            </button>
          </div>
        )}
      </div>

      {/* Card body */}
      <div
        className={`p-5 sm:p-6 flex flex-col flex-1 ${
          horizontal ? "lg:col-span-7 lg:p-7" : ""
        }`}
      >
        {/* Clean unboxed metadata */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#8C7670] mb-1.5">
          <span className="text-[#D97706]">{item.seasonTag}</span>
          <span aria-hidden="true">·</span>
          <span>{activeVariant ? activeVariant.weight : item.weightLabel}</span>
        </div>

        <h3 className="font-display text-xl sm:text-[22px] font-semibold text-[#3E2723] leading-snug mb-2">
          {item.name}
        </h3>

        <p className="text-sm text-[#6E5650] leading-relaxed mb-4">
          {item.description}
        </p>

        {/* Included items breakdown (Cookie Box & Diwali Hamper) */}
        {item.includedTreats && item.includedTreats.length > 0 && (
          <div className="mb-4 pt-3.5 border-t border-[#F1E8DA]">
            <p className="text-xs font-semibold text-[#3E2723] mb-2.5">
              What&apos;s inside
            </p>
            {item.includedTreats.some((t) => Boolean(t.image)) ? (
              <div className="grid grid-cols-2 gap-2.5">
                {item.includedTreats.map((treat) => (
                  <div
                    key={treat.name}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    {treat.image && (
                      <img
                        src={treat.image}
                        alt={treat.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-lg object-cover shrink-0 bg-[#F8F0E3]"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3E2723] leading-tight">
                        {treat.name}
                      </p>
                      <p className="text-[11px] text-[#8C7670] leading-tight mt-0.5 tabular-nums">
                        {treat.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#5B453F]">
                {item.includedTreats.map((treat) => (
                  <li key={treat.name} className="flex items-baseline gap-2">
                    <span className="text-[#D97706] shrink-0" aria-hidden="true">•</span>
                    <span>{treat.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Interactive variant selectors for Christmas Plum Cake */}
        {hasVariants && (
          <div className="mb-4 pt-3.5 border-t border-[#F1E8DA] space-y-3">
            {/* Alcoholic / Non alcoholic segmented toggle */}
            <div>
              <p className="text-xs font-semibold text-[#3E2723] mb-1.5">Style</p>
              <div
                role="group"
                aria-label="Choose plum cake style"
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F8F0E3]"
              >
                {(["Non alcoholic", "Alcoholic"] as const).map((group) => {
                  const isActive = selectedGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setSelectedGroup(group)}
                      className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? "bg-[#3E2723] text-[#FFFBF5] shadow-sm"
                          : "text-[#6E5650] hover:text-[#3E2723]"
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weight selector */}
            <div>
              <p className="text-xs font-semibold text-[#3E2723] mb-1.5">Weight</p>
              <div
                role="group"
                aria-label="Choose plum cake weight"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
              >
                {availableWeights.map((weight) => {
                  const variantForWeight = item.variants!.find(
                    (v) => v.group === selectedGroup && v.weight === weight
                  );
                  const isActive = selectedWeight === weight;
                  return (
                    <button
                      key={weight}
                      type="button"
                      onClick={() => setSelectedWeight(weight)}
                      className={`min-h-[46px] px-2 py-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                        isActive
                          ? "border-[#D97706] bg-[#FEF3C7]/60 text-[#3E2723]"
                          : "border-[#EAE0D2] bg-white text-[#6E5650] hover:border-[#CBBBA8] hover:text-[#3E2723]"
                      }`}
                    >
                      <span className="block text-xs font-semibold whitespace-nowrap">
                        {weight === "100 grams"
                          ? "100g"
                          : weight === "250 grams"
                          ? "250g"
                          : weight === "500 grams"
                          ? "500g"
                          : weight}
                      </span>
                      {variantForWeight && (
                        <span className="block text-[11px] text-[#8C7670] tabular-nums">
                          {formatINR(variantForWeight.price)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Date pricing note from PDF (Cookie Box) */}
        {item.pricingNote && (
          <p className="text-xs text-[#8C7670] mb-4 leading-relaxed">
            {item.pricingNote}
          </p>
        )}

        {/* Price + Action aligned cleanly to card bottom */}
        <div className="mt-auto pt-3 border-t border-[#F1E8DA] flex items-center justify-between gap-4">
          <div>
            <p className="text-xl font-bold text-[#3E2723] tabular-nums leading-tight">
              {formatINR(activePrice)}
            </p>
            <p className="text-[11px] text-[#8C7670] mt-0.5">
              {activeVariant ? activeVariant.label : item.weightLabel}
            </p>
          </div>

          {existingInCart ? (
            <div
              className="inline-flex items-center rounded-xl bg-[#3E2723] text-[#FFFBF5] overflow-hidden shrink-0"
              aria-label={`Quantity controls for ${item.name}`}
            >
              <button
                type="button"
                onClick={() => onUpdateQuantity(cartKey, -1)}
                aria-label={`Decrease quantity of ${item.name}`}
                className="w-11 h-11 flex items-center justify-center hover:bg-[#2B1A17] active:bg-[#1E1210] transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="min-w-[28px] text-center text-sm font-semibold tabular-nums">
                {existingInCart.quantity}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(cartKey, 1)}
                aria-label={`Increase quantity of ${item.name}`}
                className="w-11 h-11 flex items-center justify-center hover:bg-[#2B1A17] active:bg-[#1E1210] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(item, activeVariant)}
              className="min-h-[44px] px-5 rounded-xl bg-[#3E2723] text-[#FFFBF5] text-sm font-semibold hover:bg-[#2B1A17] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
