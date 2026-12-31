/* Shared domain types */

export type CartLine = { sku: string; variant: string; qty: number };

export type QuoteItem = {
  sku: string;
  name: string;
  variant: string;
  qty: number;
  unit: number;
  lineTotal: number;
  image: string | null;
  slug: string;
};

export type Quote = {
  items: QuoteItem[];
  subtotal: number;
  couponDiscount: number;
  couponApplied: string | null;
  advanceDiscount: number;
  shippingFee: number;
  total: number;
  codAvailable: boolean;
  etaDays: string;
  errors: string[];
};

export type CheckoutPayload = {
  name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  area: string;
  postal?: string;
  notes?: string;
  payMethod: "cod" | "easypaisa";
  couponCode?: string | null;
  items: CartLine[];
  tid?: string;
  confirmed?: boolean;
};

export const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"] as const;
export const PAY_STATUSES = ["unpaid", "pending-verification", "verified", "rejected", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PayStatus = (typeof PAY_STATUSES)[number];

export const ADMIN_CAPS: Record<string, string[]> = {
  owner: ["*"],
  manager: ["dashboard", "orders", "products", "customers", "content", "checkout", "discounts", "shipping", "media", "reports"],
  staff: ["dashboard", "orders", "products", "media"],
};
