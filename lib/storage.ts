import { randomUUID } from "node:crypto";
import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { put, del } from "@vercel/blob";

/**
 * Small storage abstraction for uploaded cover images. Swapping drivers
 * (local disk in dev, Vercel Blob in production) only means picking a
 * different implementation of this interface — nothing else in the app
 * depends on where files actually live.
 */
export interface StorageDriver {
  save(buffer: Buffer, extension: string): Promise<{ url: string }>;
  delete(url: string): Promise<void>;
}

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "covers");
const PUBLIC_PREFIX = "/uploads/covers";

class LocalDiskStorageDriver implements StorageDriver {
  async save(buffer: Buffer, extension: string): Promise<{ url: string }> {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(path.join(UPLOAD_DIR, filename), buffer);
    return { url: `${PUBLIC_PREFIX}/${filename}` };
  }

  async delete(url: string): Promise<void> {
    if (!url.startsWith(PUBLIC_PREFIX)) return;
    const filename = url.slice(PUBLIC_PREFIX.length + 1);
    if (!filename || filename.includes("/") || filename.includes("..")) return;
    await unlink(path.join(UPLOAD_DIR, filename)).catch(() => {});
  }
}

// Vercel's serverless functions don't have a writable/persistent local
// filesystem, so covers uploaded in production go to Vercel Blob instead.
// Authenticates automatically via Vercel's OIDC token when deployed
// (BLOB_STORE_ID is set by the dashboard "Connect Project" step) — no
// BLOB_READ_WRITE_TOKEN needed.
class VercelBlobStorageDriver implements StorageDriver {
  async save(buffer: Buffer, extension: string): Promise<{ url: string }> {
    const filename = `covers/${randomUUID()}${extension}`;
    const blob = await put(filename, buffer, { access: "public", addRandomSuffix: false });
    return { url: blob.url };
  }

  async delete(url: string): Promise<void> {
    await del(url).catch(() => {});
  }
}

export const storage: StorageDriver = process.env.VERCEL
  ? new VercelBlobStorageDriver()
  : new LocalDiskStorageDriver();
