import { Badge } from '@/components/ui/badge';
import type { LibraryStatus } from '@/lib/library/status';
import { cn } from '@/lib/utils';

const tones: Record<LibraryStatus, string> = {
  wantToRead: 'border-sage/40 bg-sage/15 text-foreground/80',
  reading: 'border-copper/30 bg-copper/12 text-accent-foreground',
  completed: 'border-primary/20 bg-primary/10 text-primary',
  abandoned: 'border-border bg-muted text-muted-foreground',
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: LibraryStatus;
  label: string;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn('font-normal', tones[status], className)}>
      {label}
    </Badge>
  );
}

export function FavoriteBadge({ label }: { label: string }) {
  return (
    <Badge variant="secondary" className="font-normal">
      {label}
    </Badge>
  );
}
