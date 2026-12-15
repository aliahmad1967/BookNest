import Image from 'next/image';

import { BidiText } from '@/components/common/bidi-text';
import { coverTone } from '@/lib/catalog/presentation';
import { cn } from '@/lib/utils';

/**
 * Covers are typographic when a book has no artwork, so the catalogue always
 * looks complete without inventing cover images. The colour is derived from the
 * slug, so a book keeps the same cover across every screen.
 */
export function BookCover({
  slug,
  title,
  author,
  coverPath,
  className,
  priority = false,
}: {
  slug: string;
  title: string;
  author: string;
  coverPath: string | null;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative aspect-[2/3] w-full overflow-hidden rounded-s-sm rounded-e-lg shadow-book ring-1 ring-black/10',
        !coverPath && coverTone(slug),
        className,
      )}
    >
      {coverPath ? (
        <Image
          src={coverPath}
          alt=""
          fill
          priority={priority}
          sizes="(max-width: 768px) 40vw, 160px"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full flex-col justify-between border-s border-white/20 p-3 ps-4">
          <span
            aria-hidden="true"
            className="text-[0.45rem] font-semibold tracking-[0.22em] uppercase opacity-55"
          >
            BookNest
          </span>
          <div className="min-w-0">
            <p className="line-clamp-4 font-display text-[0.78rem] leading-snug font-semibold text-balance sm:text-[0.84rem]">
              <BidiText>{title}</BidiText>
            </p>
            <p className="mt-1.5 line-clamp-1 text-[0.6rem] opacity-75">
              <BidiText>{author}</BidiText>
            </p>
          </div>
          <span aria-hidden="true" className="h-px w-6 bg-current opacity-40" />
        </div>
      )}
    </div>
  );
}
