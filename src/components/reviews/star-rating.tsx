import { Star } from 'lucide-react';

import { cn } from '@/lib/utils';

export function StarRating({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            'size-3.5',
            star <= value ? 'fill-copper text-copper' : 'text-muted-foreground/35',
          )}
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}
