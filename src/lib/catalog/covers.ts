import 'server-only';

import { prisma } from '@/lib/db/prisma';
import {
  detectImageExtension,
  MAX_IMAGE_BYTES,
  removeLocalImageByUrl,
  saveLocalImage,
  uploadsDirectory,
} from '@/lib/uploads/images';

export { MAX_IMAGE_BYTES, detectImageExtension };

export function coverDirectory(): string {
  return uploadsDirectory('covers');
}

export async function saveBookCover(
  bookId: string,
  bytes: Uint8Array,
  extension: string,
): Promise<string> {
  const directory = coverDirectory();
  const fileName = `${bookId}-${Date.now()}.${extension}`;
  await saveLocalImage({ dir: directory, fileName, bytes });

  const previous = await prisma.book.findUnique({
    where: { id: bookId },
    select: { coverPath: true },
  });
  const coverPath = `/api/files/covers/${fileName}`;
  await prisma.book.update({ where: { id: bookId }, data: { coverPath } });

  if (previous?.coverPath) {
    await removeLocalImageByUrl(previous.coverPath, '/api/files/covers/', directory);
  }
  return coverPath;
}

export async function removeBookCover(bookId: string): Promise<void> {
  const book = await prisma.book.findUnique({ where: { id: bookId }, select: { coverPath: true } });
  if (!book?.coverPath) return;
  await prisma.book.update({ where: { id: bookId }, data: { coverPath: null } });
  await removeLocalImageByUrl(book.coverPath, '/api/files/covers/', coverDirectory());
}

export async function readCoverFile(fileName: string): Promise<Uint8Array | null> {
  const { readLocalImage } = await import('@/lib/uploads/images');
  return readLocalImage(coverDirectory(), fileName);
}
