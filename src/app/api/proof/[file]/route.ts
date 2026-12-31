import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { getAdmin } from "@/lib/auth";
import { uploadRoot } from "@/lib/cms";

/* Payment proofs are private: only authenticated admins may view them. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { file } = await params;
  if (!/^[a-f0-9]{32}(\.[a-z]{2,4})?$/.test(file)) {
    return NextResponse.json({ error: "invalid file name" }, { status: 400 });
  }
  const safe = path.basename(file);
  try {
    const buf = await readFile(path.join(uploadRoot(), "proofs", safe));
    const ext = path.extname(safe).toLowerCase();
    const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "private, max-age=0, no-store" } });
  } catch {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
}
