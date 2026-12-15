import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * BookNest stores catalogue metadata in its original language, so an Arabic
 * page can contain English titles, author names, publishers, or ISBNs. A bare
 * inline run inside a paragraph with the opposite base direction can reorder
 * trailing punctuation and numbers. `<bdi>` isolates the run's own direction
 * while the surrounding block keeps its alignment.
 */
export function BidiText({ children, className }: { children: ReactNode; className?: string }) {
  return <bdi className={cn('bidi-isolate', className)}>{children}</bdi>;
}
