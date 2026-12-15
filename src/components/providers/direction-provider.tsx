'use client';

import { DirectionProvider as RadixDirectionProvider } from '@radix-ui/react-direction';
import type { Direction } from '@/lib/localization/config';

/**
 * Radix primitives need to know the ambient direction so that menus,
 * sliders, and scroll areas behave correctly in Arabic.
 */
export function DirectionProvider({
  dir,
  children,
}: {
  dir: Direction;
  children: React.ReactNode;
}) {
  return <RadixDirectionProvider dir={dir}>{children}</RadixDirectionProvider>;
}
