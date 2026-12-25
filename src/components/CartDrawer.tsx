import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import {
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { SHOP_CONFIG } from "../config/shop";
import type { CartItem, FulfillmentType } from "../data/menu";
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatINR,
} from "../utils/whatsapp";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

interface ValidationErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [fulfillment, setFulfillment] = useState<FulfillmentType>("pickup");
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    SHOP_CONFIG.fulfillmentSlots[0].id
  );
  const [customDate, setCustomDate] = useState<string>("");
  const [giftNote, setGiftNote] = useState<string>("");
  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [orderReadyBanner, setOrderReadyBanner] = useState(false);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const activeSlot =
    SHOP_CONFIG.fulfillmentSlots.find((s) => s.id === selectedSlotId) ??
    SHOP_CONFIG.fulfillmentSlots[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const orderPayload = {
    items,
    subtotal,
    customerName,
    customerPhone,
    address,
    fulfillment,
    slotLabel: `${activeSlot.label} (${activeSlot.window})`,
    customDate: customDate.trim() || undefined,
    giftNote,
  };

  const whatsappUrl = buildWhatsAppOrderUrl(orderPayload);

  const validateFields = (): boolean => {
    const next: ValidationErrors = {};
    if (customerName.trim().length < 2) {
      next.name = "Please enter your name.";
    }
    const phoneDigits = customerPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      next.phone = "Please enter a valid 10-digit phone number.";
    }
    if (fulfillment === "delivery" && address.trim().length < 8) {
      next.address = "Please enter your delivery address.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleWhatsAppClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const valid = validateFields();
    if (!valid) {
      e.preventDefault();
      setOrderReadyBanner(false);
      return;
    }
    setOrderReadyBanner(true);
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_CONFIG.upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setCopiedUpi(false);
    }
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppOrderMessage(orderPayload));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close cart"
        className="absolute inset-0 bg-[#2B1A17]/50 backdrop-blur-[2px] animate-backdrop cursor-default"
      />

      {/* Drawer / Bottom Sheet */}
      <div className="relative w-full md:max-w-[460px] max-h-[90vh] md:max-h-full md:h-full bg-[#FFFBF5] rounded-t-3xl md:rounded-none shadow-2xl flex flex-col overflow-hidden animate-sheet-up md:animate-drawer-right">
        {/* Mobile grab handle */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#D9CCB8]" />
        </div>

        {/* Drawer header */}
        <div className="px-5 py-3.5 border-b border-[#EAE0D2] flex items-center justify-between gap-4 shrink-0 bg-[#FFFBF5]">
          <div>
            <h2
              id="cart-drawer-title"
              className="font-display text-xl font-semibold text-[#3E2723]"
            >
              Your Order
            </h2>
            <p className="text-xs text-[#8C7670] tabular-nums">
              {totalItems} item{totalItems === 1 ? "" : "s"}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {formatINR(subtotal)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClearCart();
                  setOrderReadyBanner(false);
                }}
                className="min-h-[40px] px-2.5 text-xs font-medium text-[#8C7670] hover:text-[#B45309] transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order drawer"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[#3E2723] hover:bg-[#F8F0E3] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {items.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F8F0E3] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#D97706]" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-[#3E2723] mb-1">
                Your basket is empty
              </p>
              <p className="text-sm text-[#8C7670] max-w-[28ch] mb-6">
                Add a Christmas plum cake, cookie box, dessert tin, or Diwali hamper to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 rounded-xl bg-[#3E2723] text-[#FFFBF5] text-sm font-semibold hover:bg-[#2B1A17] transition-colors cursor-pointer"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              {/* Itemized list */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex items-start gap-3 pb-3 border-b border-[#EFE5D7] last:border-b-0 last:pb-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F8F0E3]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#3E2723] leading-snug">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#8C7670] mt-0.5">
                            {item.variantLabel ?? item.weight}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartKey)}
                          aria-label={`Remove ${item.name}`}
                          className="w-8 h-8 -mr-1 rounded-lg flex items-center justify-center text-[#8C7670] hover:text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-lg border border-[#EAE0D2] bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartKey, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-9 h-9 flex items-center justify-center text-[#3E2723] hover:bg-[#F8F0E3] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-semibold text-[#3E2723] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartKey, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-9 h-9 flex items-center justify-center text-[#3E2723] hover:bg-[#F8F0E3] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-[#3E2723] tabular-nums">
                          {formatINR(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Gift Note / Custom Message */}
              <div className="pt-4 border-t border-[#EAE0D2]">
                <label
                  htmlFor="gift-note"
                  className="block text-xs font-semibold text-[#3E2723] mb-1.5"
                >
                  Gift Note / Custom Message <span className="font-normal text-[#8C7670]">(optional)</span>
                </label>
                <textarea
                  id="gift-note"
                  rows={2}
                  maxLength={220}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Write a short note for your gift box or any packing preference..."
                  className="w-full rounded-xl border border-[#EAE0D2] bg-white px-3.5 py-2.5 text-sm text-[#3E2723] placeholder:text-[#A5918B] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15 resize-none"
                />
              </div>

              {/* Fulfillment Toggle & Slot Picker */}
              <div className="pt-4 border-t border-[#EAE0D2] space-y-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#3E2723] mb-2">
                    How would you like to receive it?
                  </p>
                  <div
                    role="group"
                    aria-label="Fulfillment method"
                    className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F8F0E3]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setFulfillment("pickup");
                        setErrors((prev) => ({ ...prev, address: undefined }));
                      }}
                      className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        fulfillment === "pickup"
                          ? "bg-[#3E2723] text-[#FFFBF5] shadow-sm"
                          : "text-[#6E5650] hover:text-[#3E2723]"
                      }`}
                    >
                      <Store className="w-4 h-4" aria-hidden="true" />
                      Store Pickup
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillment("delivery")}
                      className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        fulfillment === "delivery"
                          ? "bg-[#3E2723] text-[#FFFBF5] shadow-sm"
                          : "text-[#6E5650] hover:text-[#3E2723]"
                      }`}
                    >
                      <Truck className="w-4 h-4" aria-hidden="true" />
                      Local Delivery
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[#8C7670] leading-relaxed">
                    {fulfillment === "pickup"
                      ? SHOP_CONFIG.pickupNote
                      : SHOP_CONFIG.deliveryNote}
                  </p>
                </div>

                {/* Slot Picker */}
                <div>
                  <p className="text-xs font-semibold text-[#3E2723] mb-2">
                    Preferred Slot
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {SHOP_CONFIG.fulfillmentSlots.map((slot) => {
                      const isActive = selectedSlotId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedSlotId(slot.id)}
                          className={`min-h-[52px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isActive
                              ? "border-[#D97706] bg-[#FEF3C7]/60 text-[#3E2723]"
                              : "border-[#EAE0D2] bg-white text-[#6E5650] hover:border-[#CBBBA8]"
                          }`}
                        >
                          <span className="block text-xs font-semibold text-[#3E2723]">
                            {slot.label}
                          </span>
                          <span className="block text-[11px] text-[#8C7670] mt-0.5">
                            {slot.window}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional specific date */}
                <div>
                  <label
                    htmlFor="preferred-date"
                    className="block text-xs font-medium text-[#6E5650] mb-1"
                  >
                    Specific Date <span className="text-[#8C7670]">(optional)</span>
                  </label>
                  <input
                    id="preferred-date"
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE0D2] bg-white px-3.5 text-sm text-[#3E2723] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                  />
                </div>
              </div>

              {/* Customer Details Form */}
              <div className="pt-4 border-t border-[#EAE0D2] space-y-3">
                <p className="text-xs font-semibold text-[#3E2723]">
                  Your Details
                </p>

                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-medium text-[#6E5650] mb-1"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="e.g. Priya Sharma"
                    className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 text-sm text-[#3E2723] placeholder:text-[#A5918B] focus:outline-none focus:ring-2 ${
                      errors.name
                        ? "border-red-600 focus:border-red-600 focus:ring-red-100"
                        : "border-[#EAE0D2] focus:border-[#D97706] focus:ring-[#D97706]/15"
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-700 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="block text-xs font-medium text-[#6E5650] mb-1"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    placeholder="e.g. 98765 43210"
                    className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 text-sm text-[#3E2723] placeholder:text-[#A5918B] focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? "border-red-600 focus:border-red-600 focus:ring-red-100"
                        : "border-[#EAE0D2] focus:border-[#D97706] focus:ring-[#D97706]/15"
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-700 mt-1">{errors.phone}</p>
                  )}
                </div>

                {fulfillment === "delivery" ? (
                  <div>
                    <label
                      htmlFor="delivery-address"
                      className="block text-xs font-medium text-[#6E5650] mb-1"
                    >
                      Delivery Address *
                    </label>
                    <textarea
                      id="delivery-address"
                      rows={2}
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address)
                          setErrors((p) => ({ ...p, address: undefined }));
                      }}
                      placeholder="Flat/House no., Street, Landmark, Area & Pincode"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#3E2723] placeholder:text-[#A5918B] focus:outline-none focus:ring-2 resize-none ${
                        errors.address
                          ? "border-red-600 focus:border-red-600 focus:ring-red-100"
                          : "border-[#EAE0D2] focus:border-[#D97706] focus:ring-[#D97706]/15"
                      }`}
                    />
                    {errors.address && (
                      <p className="text-xs text-red-700 mt-1">{errors.address}</p>
                    )}
                  </div>
                ) : (
                  <p className="flex items-start gap-2 text-xs text-[#6E5650] bg-[#F8F0E3] rounded-xl p-3">
                    <MapPin className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{SHOP_CONFIG.address}</span>
                  </p>
                )}
              </div>

              {/* UPI Payment Placeholder Box */}
              <div className="rounded-xl bg-[#F8F0E3] p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#3E2723]">
                      UPI Payment Confirmation
                    </p>
                    <p className="text-sm font-mono font-semibold text-[#3E2723] mt-0.5">
                      {SHOP_CONFIG.upiId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="min-h-[36px] px-3 rounded-lg bg-white text-xs font-semibold text-[#3E2723] border border-[#EAE0D2] hover:border-[#D97706] transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedUpi ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy UPI
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-[#6E5650] leading-relaxed">
                  Please send your order on WhatsApp first. Once we confirm your slot, you can pay to the UPI ID above and share the screenshot on chat.
                </p>
              </div>

              {orderReadyBanner && (
                <div className="rounded-xl bg-white border border-[#EAE0D2] p-3.5 text-xs text-[#3E2723] space-y-2">
                  <p className="font-semibold">
                    Order summary ready for WhatsApp.
                  </p>
                  <p className="text-[#6E5650]">
                    If WhatsApp didn&apos;t open automatically, you can copy the formatted order below and paste it into chat.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="min-h-[36px] px-3 rounded-lg bg-[#F8F0E3] text-[#3E2723] font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#EFE3D0]"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                        Order Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy Order Text
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky checkout footer inside drawer */}
        {items.length > 0 && (
          <div className="px-5 pt-3 pb-safe border-t border-[#EAE0D2] bg-white shrink-0 space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E5650] font-medium">Order Total</span>
              <span className="text-lg font-bold text-[#3E2723] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              className="w-full min-h-[50px] px-5 rounded-xl bg-[#3E2723] text-[#FFFBF5] text-sm font-semibold hover:bg-[#2B1A17] active:scale-[0.99] transition-all flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              <MessageCircle className="w-4 h-4 text-[#FCD34D]" aria-hidden="true" />
              Place Order on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
