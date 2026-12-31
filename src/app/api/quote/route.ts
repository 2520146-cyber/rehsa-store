import { NextResponse } from "next/server";
import { quoteCart } from "@/lib/pricing";
import type { CartLine } from "@/lib/types";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.items)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const items: CartLine[] = body.items.slice(0, 50).map((l: CartLine) => ({
    sku: String(l.sku ?? "").slice(0, 40),
    variant: String(l.variant ?? "").slice(0, 80),
    qty: Math.floor(Number(l.qty) || 1),
  }));
  const q = await quoteCart(items, {
    couponCode: body.couponCode ?? null,
    city: body.city ? String(body.city).slice(0, 60) : undefined,
    payMethod: body.payMethod === "easypaisa" ? "easypaisa" : "cod",
  });
  return NextResponse.json(q);
}
