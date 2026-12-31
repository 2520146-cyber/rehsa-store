/* Server-side pricing engine — the single source of truth for every total.
   Never trusts client-submitted prices, discounts, or totals. */
import prisma from "@/lib/db";
import { getSettings } from "@/lib/settings";
import type { CartLine, Quote, QuoteItem } from "@/lib/types";

function parseJSON<T>(s: string | null | undefined, fallback: T): T {
  if (!s) return fallback;
  try { return JSON.parse(s) as T; } catch { return fallback; }
}

export async function quoteCart(
  lines: CartLine[],
  opts: { couponCode?: string | null; city?: string; payMethod?: "cod" | "easypaisa" }
): Promise<Quote> {
  const settings = await getSettings();
  const out: Quote = {
    items: [], subtotal: 0, couponDiscount: 0, couponApplied: null,
    advanceDiscount: 0, shippingFee: 0, total: 0,
    codAvailable: true, etaDays: "3–5 days", errors: [],
  };

  if (!Array.isArray(lines) || lines.length === 0) {
    out.errors.push("Your bag is empty.");
    return out;
  }

  for (const line of lines) {
    const qty = Math.max(1, Math.min(99, Math.floor(Number(line.qty) || 1)));
    const product = await prisma.product.findUnique({ where: { sku: String(line.sku).slice(0, 40) } });
    if (!product || !product.published) { out.errors.push(`A product in your bag (${line.sku}) is no longer available.`); continue; }
    if (product.stock <= 0) { out.errors.push(`${product.name} is out of stock.`); continue; }
    if (qty > product.stock) { out.errors.push(`Only ${product.stock} left of ${product.name}.`); continue; }
    const unit = product.salePrice && product.salePrice < product.price ? product.salePrice : product.price;
    const images = parseJSON<string[]>(product.images, []);
    const item: QuoteItem = {
      sku: product.sku, name: product.name, slug: product.slug,
      variant: String(line.variant ?? "").slice(0, 80), qty, unit,
      lineTotal: unit * qty, image: images[0] ?? null,
    };
    out.items.push(item);
    out.subtotal += item.lineTotal;
  }
  if (out.errors.length || !out.items.length) return out;

  // ---- coupon ----
  const code = opts.couponCode ? String(opts.couponCode).trim().toUpperCase().slice(0, 20) : "";
  if (code) {
    const c = await prisma.coupon.findUnique({ where: { code } });
    const now = new Date();
    if (!c || !c.active) out.errors.push("This discount code is not valid.");
    else if (c.expires && c.expires < now) out.errors.push("This discount code has expired.");
    else if (c.usageLimit != null && c.used >= c.usageLimit) out.errors.push("This discount code has reached its usage limit.");
    else if (out.subtotal < c.minOrder) out.errors.push(`This code requires a minimum order of Rs ${c.minOrder.toLocaleString("en-PK")}.`);
    else {
      out.couponDiscount = c.type === "percent" ? Math.round((out.subtotal * c.value) / 100) : Math.min(c.value, out.subtotal);
      out.couponApplied = c.code;
    }
    if (out.errors.length) return out; // surface coupon errors early
  }

  const afterCoupon = out.subtotal - out.couponDiscount;

  // ---- advance discount (Easypaisa) ----
  if (opts.payMethod === "easypaisa" && settings.easypaisaEnabled) {
    out.advanceDiscount = Math.round((afterCoupon * (settings.advanceDiscountPct || 0)) / 100);
  }
  const payable = afterCoupon - out.advanceDiscount;

  // ---- shipping ----
  // NOTE: SQLite is case-sensitive; on PostgreSQL add `mode: "insensitive"` for city matching.
  const zone = opts.city
    ? await prisma.shippingZone.findFirst({ where: { city: String(opts.city).trim() } })
    : null;
  if (settings.freeShipThreshold && payable >= settings.freeShipThreshold) out.shippingFee = 0;
  else {
    const fallback = await prisma.setting.findUnique({ where: { key: "defaultShipFee" } });
    const defaultFee = fallback ? Number(JSON.parse(fallback.value)) : 250;
    out.shippingFee = zone ? zone.fee : defaultFee;
  }
  out.codAvailable = zone ? zone.codAvailable : true;
  out.etaDays = zone ? zone.days : "3–5 days";
  out.total = payable + out.shippingFee;
  return out;
}

export function makeOrderNumber(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `RH-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function money(n: number): string {
  return `Rs ${Math.round(n).toLocaleString("en-PK")}`;
}
