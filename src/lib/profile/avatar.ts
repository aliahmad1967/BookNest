import 'server-only';

import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';

import { prisma } from '@/lib/db/prisma';

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export const AVATAR_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
};

export type ImageExtension = keyof typeof AVATAR_MIME;

/** Sniffs the file signature so a renamed executable cannot pass as an image. */
export function detectImageExtension(bytes: Uint8Array): ImageExtension | null {
  const startsWith = (...signature: number[]) =>
    signature.every((value, index) => bytes[index] === value);

  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png';
  if (startsWith(0xff, 0xd8, 0xff)) return 'jpg';
  if (
    startsWith(0x52, 0x49, 0x46, 0x46) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'webp';
  }
  if (startsWith(0x47, 0x49, 0x46, 0x38)) return 'gif';

  return null;
}

export function avatarDirectory(): string {
  return resolve(process.cwd(), 'uploads', 'avatars');
}

export async function saveAvatar(
  userId: string,
  bytes: Uint8Array,
  extension: ImageExtension,
): Promise<string> {
  const directory = avatarDirectory();
  await mkdir(directory, { recursive: true });

  const fileName = `${userId}-${Date.now()}.${extension}`;
  await writeFile(resolve(directory, fileName), bytes);

  const previous = await prisma.user.findUnique({
    where: { id: userId },
    select: { avatarPath: true },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { avatarPath: `/api/files/avatars/${fileName}` },
  });

  if (previous?.avatarPath) {
    await removeAvatarFile(previous.avatarPath);
  }

  return `/api/files/avatars/${fileName}`;
}

export async function removeAvatar(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { avatarPath: true },
  });

  if (!user?.avatarPath) return;

  await prisma.user.update({ where: { id: userId }, data: { avatarPath: null } });
  await removeAvatarFile(user.avatarPath);
}

async function removeAvatarFile(avatarPath: string): Promise<void> {
  const prefix = '/api/files/avatars/';
  if (!avatarPath.startsWith(prefix)) return;

  const fileName = basename(avatarPath.slice(prefix.length));
  if (!fileName) return;

  const filePath = resolve(avatarDirectory(), fileName);
  if (!filePath.startsWith(avatarDirectory())) return;

  await rm(filePath, { force: true });
}

/** Used by the file route to read an avatar after ownership checks. */
export async function readAvatarFile(fileName: string): Promise<Uint8Array | null> {
  const safeName = basename(fileName);
  const filePath = resolve(avatarDirectory(), safeName);

  if (!filePath.startsWith(avatarDirectory()) || !existsSync(filePath)) return null;

  return new Uint8Array(await readFile(filePath));
}
