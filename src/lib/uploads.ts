import { put } from "@vercel/blob";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { uploadRoot } from "@/lib/cms";

export function usingBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function saveImage(
  buf: Buffer,
  subdir: "media" | "proofs",
  origName: string
): Promise<string> {
  const ext = path.extname(origName || "").toLowerCase();
  const safeExt = [".jpg", ".jpeg", ".png", ".webp"].includes(ext)
    ? ext
    : ".jpg";

  const fname = `${crypto.randomBytes(16).toString("hex")}${safeExt}`;

  if (usingBlob()) {
    const contentType =
      safeExt === ".png" ? "image/png" :
      safeExt === ".webp" ? "image/webp" :
      "image/jpeg";

    const { url } = await put(`${subdir}/${fname}`, buf, {
      access: "public",
      addRandomSuffix: false,
      contentType,
    });

    return url;
  }

  // Never write to Vercel's read-only deployment filesystem.
  if (process.env.VERCEL) {
    throw new Error(
      "Vercel Blob is not configured. Set BLOB_READ_WRITE_TOKEN."
    );
  }

  // Local development only.
  const dir = path.join(uploadRoot(), subdir);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fname), buf);

  return subdir === "media"
    ? `/api/media/${fname}`
    : `proofs/${fname}`;
}
