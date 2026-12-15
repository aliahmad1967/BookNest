import "server-only";

import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const IMAGE_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

export type ImageExtension = keyof typeof IMAGE_MIME;

export function detectImageExtension(bytes: Uint8Array): ImageExtension | null {
  const startsWith = (...signature: number[]) =>
    signature.every((value, index) => bytes[index] === value);

  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (startsWith(0xff, 0xd8, 0xff)) return "jpg";
  if (
    startsWith(0x52, 0x49, 0x46, 0x46) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  if (startsWith(0x47, 0x49, 0x46, 0x38)) return "gif";
  return null;
}

export function uploadsDirectory(...segments: string[]): string {
  return resolve(process.cwd(), "uploads", ...segments);
}

export async function saveLocalImage(options: {
  dir: string;
  fileName: string;
  bytes: Uint8Array;
}): Promise<void> {
  await mkdir(options.dir, { recursive: true });
  await writeFile(resolve(options.dir, options.fileName), options.bytes);
}

export async function readLocalImage(dir: string, fileName: string): Promise<Uint8Array | null> {
  const safeName = basename(fileName);
  const filePath = resolve(dir, safeName);
  if (!filePath.startsWith(dir) || !existsSync(filePath)) return null;
  return new Uint8Array(await readFile(filePath));
}

export async function removeLocalImageByUrl(urlPath: string, prefix: string, dir: string): Promise<void> {
  if (!urlPath.startsWith(prefix)) return;
  const fileName = basename(urlPath.slice(prefix.length));
  if (!fileName) return;
  const filePath = resolve(dir, fileName);
  if (!filePath.startsWith(dir)) return;
  await rm(filePath, { force: true });
}
