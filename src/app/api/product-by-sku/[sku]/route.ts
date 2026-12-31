import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params;
  const p = await prisma.product.findUnique({
    where: { sku },
    select: { sku: true, name: true, price: true, salePrice: true, stock: true, images: true },
  });
  if (!p) return NextResponse.json({ error: "not found" }, { status: 404 });
  let images: string[] = [];
  try { images = JSON.parse(p.images); } catch {}
  return NextResponse.json({ ...p, images, unit: p.salePrice && p.salePrice < p.price ? p.salePrice : p.price });
}
