import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { quoteCart, makeOrderNumber } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { getPageData } from "@/lib/cms";
import { getCustomer, setCustomerSession } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_PROOF_BYTES = 5 * 1024 * 1024;

const payloadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{10,15}$/, "invalid phone"),
  email: z.string().trim().email().max(80).optional().or(z.literal("")),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(60),
  area: z.string().trim().min(2).max(60),
  postal: z.string().trim().max(12).optional().or(z.literal("")),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
  payMethod: z.enum(["cod", "easypaisa"]),
  couponCode: z.string().trim().max(20).optional().nullable(),
  tid: z.string().trim().max(40).optional().or(z.literal("")),
  confirmed: z.boolean().optional(),
  items: z.array(z.object({
    sku: z.string().max(40),
    variant: z.string().max(80).default(""),
    qty: z.number().int().min(1).max(99),
  })).min(1).max(50),
});

export async function POST(req: Request) {
  const settings = await getSettings();
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ errors: ["Invalid form submission."] }, { status: 400 });

  // payload arrives as JSON string field + optional proof file
  let parsed;
  try {
    parsed = payloadSchema.parse(JSON.parse(String(form.get("payload") ?? "{}")));
  } catch (e) {
    const issues = e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`) : ["Invalid payload."];
    return NextResponse.json({ errors: issues }, { status: 400 });
  }

  // server-side recompute — never trust submitted totals
  const q = await quoteCart(parsed.items, { couponCode: parsed.couponCode, city: parsed.city, payMethod: parsed.payMethod });
  if (q.errors.length) return NextResponse.json({ errors: q.errors }, { status: 400 });

  // payment-method validation
  const checkoutCms = await getPageData("checkout");
  if (parsed.payMethod === "easypaisa") {
    if (!settings.easypaisaEnabled) return NextResponse.json({ errors: ["Easypaisa payment is currently unavailable."] }, { status: 400 });
    if (checkoutCms.epRequireProof !== false && !form.get("proof")) {
      return NextResponse.json({ errors: ["Please upload your payment receipt."] }, { status: 400 });
    }
    if (checkoutCms.epRequireTid !== false && !parsed.tid) {
      return NextResponse.json({ errors: ["Please enter the transaction ID / reference number."] }, { status: 400 });
    }
    if (!parsed.confirmed) {
      return NextResponse.json({ errors: ["Please confirm the payment has been made."] }, { status: 400 });
    }
  } else {
    if (!settings.codEnabled) return NextResponse.json({ errors: ["Cash on Delivery is currently unavailable."] }, { status: 400 });
    if (!q.codAvailable) {
      return NextResponse.json({ errors: ["Cash on Delivery is not available for your city. Please pay in advance via Easypaisa."] }, { status: 400 });
    }
  }

  // proof file validation + storage
  let proofPath: string | null = null;
  const proof = form.get("proof");
  if (proof instanceof File && proof.size > 0) {
    if (!ALLOWED_TYPES.has(proof.type)) return NextResponse.json({ errors: ["Receipt must be a JPG, PNG or WebP image."] }, { status: 400 });
    if (proof.size > MAX_PROOF_BYTES) return NextResponse.json({ errors: ["Receipt image must be under 5 MB."] }, { status: 400 });
    const buf = Buffer.from(await proof.arrayBuffer());
    const magic = buf.subarray(0, 12);
    const isJpeg = magic[0] === 0xff && magic[1] === 0xd8;
    const isPng = magic[0] === 0x89 && magic[1] === 0x50;
    const isWebp = magic.subarray(0, 4).toString("ascii") === "RIFF" && magic.subarray(8, 12).toString("ascii") === "WEBP";
    if (!isJpeg && !isPng && !isWebp) return NextResponse.json({ errors: ["File content does not match an image."] }, { status: 400 });

    proofPath = await saveImage(buf, "proofs", proof.name);
  }

  // stock re-check inside transaction
  const order = await prisma.$transaction(async (tx) => {
    for (const it of q.items) {
      const p = await tx.product.findUnique({ where: { sku: it.sku }, select: { id: true, stock: true } });
      if (!p || p.stock < it.qty) throw new Error(`STOCK:${it.sku}`);
    }
    for (const it of q.items) {
      await tx.product.update({ where: { sku: it.sku }, data: { stock: { decrement: it.qty }, sold: { increment: it.qty } } });
    }
    if (q.couponApplied) {
      await tx.coupon.update({ where: { code: q.couponApplied }, data: { used: { increment: 1 } } });
    }

    // link or create the customer record
    const session = await getCustomer();
    let customer = session;
    if (!customer && parsed.email) customer = await tx.customer.findUnique({ where: { email: parsed.email } });
    if (!customer) {
      customer = await tx.customer.findFirst({ where: { phone: parsed.phone } });
    }
    if (!customer) {
      customer = await tx.customer.create({
        data: { name: parsed.name, phone: parsed.phone, email: parsed.email || null, notes: "Auto-created from order" },
      });
    } else if (!customer.email && parsed.email) {
      await tx.customer.update({ where: { id: customer.id }, data: { email: parsed.email } });
    }

    const created = await tx.order.create({
      data: {
        orderNumber: makeOrderNumber(),
        customerId: customer.id,
        custName: parsed.name, custPhone: parsed.phone, custEmail: parsed.email || null,
        address: parsed.address, city: parsed.city, area: parsed.area,
        postal: parsed.postal ?? "", notes: parsed.notes ?? "",
        subtotal: q.subtotal, couponCode: q.couponApplied, couponDiscount: q.couponDiscount,
        advanceDiscount: q.advanceDiscount, shippingFee: q.shippingFee, total: q.total,
        payMethod: parsed.payMethod,
        payStatus: parsed.payMethod === "cod" ? "unpaid" : "pending-verification",
        status: "pending",
        etaDays: q.etaDays,
        proofPath, tid: parsed.tid || null,
        items: {
          create: q.items.map((it) => ({
            productId: undefined, sku: it.sku, name: it.name, variant: it.variant,
            image: it.image, unitPrice: it.unit, qty: it.qty, lineTotal: it.lineTotal,
          })),
        },
        events: { create: { actor: "customer", action: `Order placed (${parsed.payMethod === "cod" ? "Cash on Delivery" : "Easypaisa advance"})` } },
      },
      include: { items: true },
    });

    await tx.customer.update({ where: { id: customer.id }, data: { totalSpent: { increment: q.total } } });
    return created;
  }).catch((e) => {
    if (e instanceof Error && e.message.startsWith("STOCK:")) return { stockError: e.message.split(":")[1] };
    throw e;
  });

  if ("stockError" in order && order.stockError) {
    return NextResponse.json({ errors: [`Stock changed for ${order.stockError}. Please review your bag.`] }, { status: 409 });
  }
  if (!("orderNumber" in order)) {
    return NextResponse.json({ errors: ["Order could not be created. Please try again."] }, { status: 500 });
  }

  await prisma.auditLog.create({ data: { actor: "customer", action: "order.placed", detail: `${order.orderNumber} · ${q.items.length} item(s) · Rs ${q.total} · ${parsed.payMethod}` } });

  return NextResponse.json({ ok: true, orderNumber: order.orderNumber, id: order.id });
}
