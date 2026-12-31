import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { uploadRoot } from "@/lib/cms";

/* Public media serving (uploaded library images). Payment proofs use /api/proof and are admin-only. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!/^[a-f0-9]{32}(\.[a-z]{2,4})?$/.test(file)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const safe = path.basename(file);
  try {
    const buf = await readFile(path.join(uploadRoot(), "media", safe));
    const ext = path.extname(safe).toLowerCase();
    const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return new NextResponse(new Uint8Array(buf), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
}
