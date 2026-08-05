import { randomUUID } from "node:crypto";
import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";

/**
 * Small storage abstraction for uploaded cover images. Swapping the local
 * disk driver for an S3/R2 driver later only means implementing this
 * interface again — nothing else in the app depends on where files live.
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

export const storage: StorageDriver = new LocalDiskStorageDriver();
