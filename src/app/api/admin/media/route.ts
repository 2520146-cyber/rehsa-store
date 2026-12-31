import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAdmin, adminName } from "@/lib/admin-guard";
import { saveImage, usingBlob } from "@/lib/uploads";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

/* Media library: upload (multipart) or add-by-URL / delete / alt text (JSON) */

export async function POST(req: Request) {
  const guard = await requireAdmin("media");
  if ("error" in guard) return guard.error;
  const actor = adminName(guard.admin);

  const contentType = req.headers.get("content-type") ?? "";

  /* ---- multipart upload ---- */
  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "No file received." }, { status: 400 });
    if (!ALLOWED_TYPES.has(file.type)) return NextResponse.json({ error: "Only JPG / PNG / WebP images are allowed." }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "Images must be under 5 MB." }, { status: 400 });

    const buf = Buffer.from(await file.arrayBuffer());
    const magic = buf.subarray(0, 12);
    const isJpeg = magic[0] === 0xff && magic[1] === 0xd8;
    const isPng = magic[0] === 0x89 && magic[1] === 0x50;
    const isWebp = magic.subarray(0, 4).toString("ascii") === "RIFF" && magic.subarray(8, 12).toString("ascii") === "WEBP";
    if (!isJpeg && !isPng && !isWebp) return NextResponse.json({ error: "File content does not match an image." }, { status: 400 });

    const url = await saveImage(buf, "media", file.name);

    const alt = String(form.get("alt") ?? "").slice(0, 120).replace(/[^a-zA-Z0-9 _-]/g, "");
    const media = await prisma.media.create({
      data: { url, alt, group: "uploads", local: !usingBlob() },
    });
    await prisma.auditLog.create({ data: { actor, action: "media.upload", detail: `${file.name} (${(file.size / 1024).toFixed(0)} KB)` } });
    return NextResponse.json({ ok: true, media });
  }

  /* ---- JSON actions ---- */
  const body = await req.json().catch(() => null);
  const schema = z.discriminatedUnion("action", [
    z.object({ action: z.literal("add-url"), url: z.string().trim().regex(/^https?:\/\/.+/).max(2000), alt: z.string().trim().max(120).default(""), group: z.string().trim().max(40).default("uploads") }),
    z.object({ action: z.literal("delete"), id: z.string() }),
    z.object({ action: z.literal("alt"), id: z.string(), alt: z.string().trim().max(120) }),
  ]);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const d = parsed.data;

  if (d.action === "add-url") {
    const media = await prisma.media.create({ data: { url: d.url, alt: d.alt, group: d.group, local: false } });
    await prisma.auditLog.create({ data: { actor, action: "media.add-url", detail: d.url.slice(0, 100) } });
    return NextResponse.json({ ok: true, media });
  }
  if (d.action === "delete") {
    await prisma.media.delete({ where: { id: d.id } }).catch(() => null);
    return NextResponse.json({ ok: true });
  }
  // alt
  await prisma.media.update({ where: { id: d.id }, data: { alt: d.alt } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
