export type CategoryId = "all" | "plum-cake" | "cookies" | "desserts" | "hampers";

export type QuickFilterId = "none" | "non-alcoholic" | "giftable";

export interface MenuVariant {
  id: string;
  label: string;
  group?: "Alcoholic" | "Non alcoholic";
  weight: string;
  price: number;
  note?: string;
}

export interface IncludedTreat {
  name: string;
  detail: string;
  image?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<CategoryId, "all">;
  categoryLabel: string;
  seasonTag: string;
  description: string;
  weightLabel: string;
  image: string;
  secondaryImage?: string;
  imageAlt: string;
  secondaryImageAlt?: string;
  basePrice?: number;
  pricingNote?: string;
  variants?: MenuVariant[];
  includedTreats?: IncludedTreat[];
  hasNonAlcoholicOption?: boolean;
  isGiftable?: boolean;
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  name: string;
  image: string;
  variantLabel?: string;
  weight: string;
  unitPrice: number;
  quantity: number;
}

export type FulfillmentType = "pickup" | "delivery";

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "all", label: "All Menu" },
  { id: "plum-cake", label: "Plum Cake" },
  { id: "cookies", label: "Cookie Box" },
  { id: "desserts", label: "Puddings & Tiramisu" },
  { id: "hampers", label: "Gift Hampers" },
];

/**
 * Exact date-aware pricing from Page 2 of the Funbatter's PDF:
 * "Box of 4 cookies at just 200/- till December 22nd. (250/- from December 23rd onwards )"
 */
export function getCookieBoxActivePrice(now: Date = new Date()): {
  price: number;
  isEarlyBird: boolean;
  note: string;
} {
  const cutoffEnd = new Date("2026-12-22T23:59:59+05:30");
  const isEarlyBird = now.getTime() <= cutoffEnd.getTime();
  return {
    price: isEarlyBird ? 200 : 250,
    isEarlyBird,
    note: isEarlyBird
      ? "₹200 early-bird offer till December 22nd (₹250 from December 23rd onwards)."
      : "₹250 from December 23rd onwards (early-bird ₹200 was valid till December 22nd).",
  };
}

const cookieBoxPricing = getCookieBoxActivePrice();

/**
 * Complete menu extracted verbatim from:
 * 1) /public/assets/aistudio/fun_batter_d61a5de3.pdf (2026 Christmas menu)
 * 2) /public/assets/aistudio/Diwali_hampers_ffd9c9ef.jpeg (2026 Diwali hamper)
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    id: "christmas-plum-cake",
    name: "Christmas Plum Cake",
    category: "plum-cake",
    categoryLabel: "Christmas Menu",
    seasonTag: "2026 Christmas Menu",
    description:
      "Rich, spiced festive plum cake loaded with dried fruits and topped with toasted nuts. Available in Alcoholic and Non alcoholic versions across four loaf sizes.",
    weightLabel: "100g – 1 kg",
    image: "/assets/products/plum-cake.jpg",
    imageAlt: "Sliced Funbatter's Christmas plum cake studded with dried fruits and topped with chopped nuts on a wooden board",
    hasNonAlcoholicOption: true,
    isGiftable: true,
    variants: [
      { id: "alc-100g", group: "Alcoholic", label: "Alcoholic · 100 grams", weight: "100 grams", price: 200 },
      { id: "alc-250g", group: "Alcoholic", label: "Alcoholic · 250 grams", weight: "250 grams", price: 450 },
      { id: "alc-500g", group: "Alcoholic", label: "Alcoholic · 500 grams", weight: "500 grams", price: 800 },
      { id: "alc-1kg", group: "Alcoholic", label: "Alcoholic · 1 kg", weight: "1 kg", price: 1500 },
      { id: "nonalc-100g", group: "Non alcoholic", label: "Non alcoholic · 100 grams", weight: "100 grams", price: 175 },
      { id: "nonalc-250g", group: "Non alcoholic", label: "Non alcoholic · 250 grams", weight: "250 grams", price: 350 },
      { id: "nonalc-500g", group: "Non alcoholic", label: "Non alcoholic · 500 grams", weight: "500 grams", price: 650 },
      { id: "nonalc-1kg", group: "Non alcoholic", label: "Non alcoholic · 1 kg", weight: "1 kg", price: 1200 },
    ],
  },
  {
    id: "assorted-cookie-box",
    name: "Assorted Cookie Box",
    category: "cookies",
    categoryLabel: "Cookies",
    seasonTag: "Box of 4 cookies",
    description:
      "A curated tasting box of four bakery cookies packed fresh in parchment and a kraft gift box.",
    weightLabel: "Box of 4",
    image: "/assets/products/cookie-box.jpg",
    imageAlt: "Kraft box containing four assorted Funbatter's cookies: double chocolate, nutty caramel, chocolate chunk, and red velvet cream cheese",
    basePrice: cookieBoxPricing.price,
    pricingNote: cookieBoxPricing.note,
    isGiftable: true,
    includedTreats: [
      { name: "Double chocolate cookie", detail: "1 pc" },
      { name: "Nutty caramel cookie", detail: "1 pc" },
      { name: "Chocolate chunk cookie", detail: "1 pc" },
      { name: "Red velvet cream cheese cookie", detail: "1 pc" },
    ],
  },
  {
    id: "tiramisu",
    name: "Tiramisu",
    category: "desserts",
    categoryLabel: "Desserts",
    seasonTag: "Individual Tin",
    description:
      "Coffee-soaked layers paired with creamy mascarpone and finished with a generous dusting of cocoa in a ready-to-spoon gold tin.",
    weightLabel: "80 grams",
    image: "/assets/products/tiramisu.jpg",
    imageAlt: "Funbatter's Tiramisu in a gold rectangular tin dusted with cocoa with a spoonful lifted",
    basePrice: 125,
  },
  {
    id: "sticky-toffee-pudding",
    name: "Sticky Toffee Pudding",
    category: "desserts",
    categoryLabel: "Desserts",
    seasonTag: "Individual Tin",
    description:
      "Tender spiced cake bathed in glossy dark toffee sauce inside a gold dessert tin. Ideal enjoyed warm.",
    weightLabel: "110 grams",
    image: "/assets/products/sticky-toffee.jpg",
    imageAlt: "Funbatter's Sticky Toffee Pudding in a gold round tin with glossy toffee sauce on a spoon",
    basePrice: 125,
  },
  {
    id: "diwali-hamper-2026",
    name: "2026 Diwali Hamper",
    category: "hampers",
    categoryLabel: "Gift Hamper",
    seasonTag: "Festive Hamper",
    description:
      "Vibrant orange window hamper tied with a gold ribbon, thoughtfully packed with four handcrafted sweet and savory bakes.",
    weightLabel: "4 pcs · 475g total",
    image: "/assets/products/diwali-hamper-box.jpg",
    secondaryImage: "/assets/products/diwali-hamper-open.jpg",
    imageAlt: "Funbatter's vibrant orange 2026 Diwali hamper box tied with a gold satin ribbon",
    secondaryImageAlt: "Open contents of the 2026 Diwali hamper displaying mawa cake, saffron tres leche, Korean cream cheese bun, and Nutella cookie pie",
    basePrice: 499,
    isGiftable: true,
    includedTreats: [
      {
        name: "Mawa cake",
        detail: "1 pc · 100 grams",
        image: "/assets/products/hamper-mawa-cake.jpg",
      },
      {
        name: "Saffron tres leche",
        detail: "1 pc · 150 grams",
        image: "/assets/products/hamper-tres-leche.jpg",
      },
      {
        name: "Korean cream cheese bun",
        detail: "1 pc · 75 grams",
        image: "/assets/products/hamper-korean-bun.jpg",
      },
      {
        name: "Nutella cookie pie",
        detail: "1 pc · 150 grams",
        image: "/assets/products/hamper-cookie-pie.jpg",
      },
    ],
  },
];
