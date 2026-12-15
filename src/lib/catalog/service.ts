import 'server-only';

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import type { CreateBookInput } from './schemas';

export type CreateBookResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; code: string; fields?: Record<string, string> };

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
  return base || 'book';
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title);
  let candidate = base;
  let n = 2;
  while (await prisma.book.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export async function createBook(input: CreateBookInput): Promise<CreateBookResult> {
  const category = await prisma.category.findUnique({
    where: { slug: input.categorySlug },
    select: { id: true },
  });
  if (!category)
    return {
      ok: false,
      code: 'errors.categoryNotFound',
      fields: { categorySlug: 'errors.categoryNotFound' },
    };

  const slug = await uniqueSlug(input.titleEn?.trim() || input.titleAr.trim());

  try {
    const book = await prisma.book.create({
      data: {
        slug,
        titleAr: input.titleAr,
        titleEn: input.titleEn ?? null,
        authorAr: input.authorAr,
        authorEn: input.authorEn ?? null,
        descriptionAr: input.descriptionAr ?? null,
        descriptionEn: input.descriptionEn ?? null,
        language: input.language,
        pageCount: input.pageCount ?? null,
        publishedYear: input.publishedYear ?? null,
        publisher: input.publisher ?? null,
        isbn: input.isbn ?? null,
        categories: { connect: { id: category.id } },
      },
      select: { id: true, slug: true },
    });
    return { ok: true, id: book.id, slug: book.slug };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, code: 'errors.bookAlreadyExists', fields: { isbn: 'errors.isbnTaken' } };
    }
    throw error;
  }
}
