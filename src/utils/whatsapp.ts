import { SHOP_CONFIG } from "../config/shop";
import type { CartItem, FulfillmentType } from "../data/menu";

export function formatINR(amount: number): string {
  return `${SHOP_CONFIG.currencySymbol}${amount.toLocaleString("en-IN")}`;
}

export interface WhatsAppOrderPayload {
  items: CartItem[];
  subtotal: number;
  customerName: string;
  customerPhone: string;
  address: string;
  fulfillment: FulfillmentType;
  slotLabel: string;
  customDate?: string;
  giftNote: string;
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const {
    items,
    subtotal,
    customerName,
    customerPhone,
    address,
    fulfillment,
    slotLabel,
    customDate,
    giftNote,
  } = payload;

  const lines: string[] = [];
  lines.push(`Hi ${SHOP_CONFIG.name}! I'd like to place an order.`);
  lines.push("");
  lines.push("*ORDER DETAILS*");

  items.forEach((item, index) => {
    const variantPart = item.variantLabel ? ` (${item.variantLabel})` : item.weight ? ` (${item.weight})` : "";
    const lineTotal = item.unitPrice * item.quantity;
    lines.push(`${index + 1}. ${item.name}${variantPart} x ${item.quantity} = ${formatINR(lineTotal)}`);
  });

  lines.push("");
  lines.push(`*Total: ${formatINR(subtotal)}*`);
  if (fulfillment === "delivery") {
    lines.push("_(Delivery fee, if applicable, to be confirmed on chat)_");
  }

  lines.push("");
  lines.push("*FULFILLMENT*");
  lines.push(`Mode: ${fulfillment === "pickup" ? "Store Pickup" : "Local Delivery"}`);
  const formattedSlot = customDate ? `${slotLabel} · ${customDate}` : slotLabel;
  lines.push(`Preferred Slot: ${formattedSlot}`);

  lines.push("");
  lines.push("*CUSTOMER*");
  lines.push(`Name: ${customerName.trim()}`);
  lines.push(`Phone: ${customerPhone.trim()}`);
  if (fulfillment === "delivery" && address.trim()) {
    lines.push(`Address: ${address.trim()}`);
  }

  if (giftNote.trim()) {
    lines.push("");
    lines.push("*GIFT NOTE / CUSTOM MESSAGE*");
    lines.push(giftNote.trim());
  }

  lines.push("");
  lines.push(`Payment via UPI: ${SHOP_CONFIG.upiId}`);
  lines.push("Please confirm availability and share payment details. Thank you!");

  return lines.join("\n");
}

export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const digitsOnly = SHOP_CONFIG.whatsappNumber.replace(/\D/g, "");
  const message = buildWhatsAppOrderMessage(payload);
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppUrl(): string {
  const digitsOnly = SHOP_CONFIG.whatsappNumber.replace(/\D/g, "");
  const text = `Hi ${SHOP_CONFIG.name}! I have a question about your festive menu.`;
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(text)}`;
}
