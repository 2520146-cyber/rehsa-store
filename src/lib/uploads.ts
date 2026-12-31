import { put } from "@vercel/blob";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { uploadRoot } from "@/lib/cms";

/* Unified image storage.
   - On Vercel (BLOB_READ_WRITE_TOKEN set): stores files in Vercel Blob and
     returns an absolute https URL (works on read-only serverless filesystems).
   - Locally: stores files on disk under UPLOAD_DIR and returns a relative
     path served by /api/media and /api/proof. */

export function usingBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function saveImage(
  buf: Buffer,
  subdir: "media" | "proofs",
  origName: string
): Promise<string> {
  const fname = `${crypto.randomBytes(16).toString("hex")}${path.extname(origName || "").slice(0, 8) || ".jpg"}`;

  if (usingBlob()) {
    const ext = path.extname(fname).toLowerCase();
    const contentType = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    const { url } = await put(`${subdir}/${fname}`, buf, {
      access: "public",
      addRandomSuffix: false,
      contentType,
    });
    return url;
  }

  const dir = path.join(uploadRoot(), subdir);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fname), buf);
  return subdir === "media" ? `/api/media/${fname}` : `proofs/${fname}`;
}
