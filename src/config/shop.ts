/**
 * Single source of truth for Funbatter's storefront configuration.
 * Update WHATSAPP_NUMBER, UPI_ID, or ADDRESS here to reflect across the entire app.
 */
export const SHOP_NAME = "Funbatter's";
export const BRAND_SUBTITLE = "Funbatter by uthayanela";
export const WHATSAPP_NUMBER = "917708939808";
export const UPI_ID = "uthayanelaram-2@oksbi";
export const ADDRESS =
  "1C, First Floor, Plaza Opulence Apartments, Corporation Road, Perungudi, Chennai - 600096";

export const SHOP_CONFIG = {
  name: SHOP_NAME,
  subtitle: BRAND_SUBTITLE,
  whatsappNumber: WHATSAPP_NUMBER,
  upiId: UPI_ID,
  address: ADDRESS,
  currencySymbol: "₹",
  announcement: "Fresh Batch Baked Daily",
  seasonLabel: "2026 Festive & Christmas Menu",
  deliveryNote: "Local delivery slots confirmed on WhatsApp. Delivery fee (if applicable) shared before dispatch.",
  pickupNote: "Collect freshly packed from our kitchen at your chosen time slot.",
  footerCredit: "Powered by Karpi Tech Labs",
  fulfillmentSlots: [
    { id: "today-evening", label: "Today Evening", window: "4:00 PM – 8:00 PM" },
    { id: "tomorrow-morning", label: "Tomorrow Morning", window: "9:30 AM – 12:30 PM" },
    { id: "tomorrow-evening", label: "Tomorrow Evening", window: "4:00 PM – 8:00 PM" },
    { id: "weekend-preorder", label: "Weekend Pre-order", window: "Sat / Sun Slot" },
  ] as const,
} as const;
