import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { serializeProduct } from "@/lib/cms";

const schema = z.object({ skus: z.array(z.string().max(40)).min(1).max(100) });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ products: [] });
  const products = await prisma.product.findMany({
    where: { sku: { in: parsed.data.skus }, published: true },
    include: { category: true, collection: true },
  });
  return NextResponse.json({ products: products.map(serializeProduct) });
}
