import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const tones = {
  forest: 'border-primary/15 bg-primary/8 text-primary',
  copper: 'border-copper/20 bg-copper/10 text-accent-foreground',
  sage: 'border-sage/30 bg-sage/15 text-foreground/70',
  muted: 'border-border bg-muted/50 text-muted-foreground',
} as const;

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'forest',
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof tones;
}) {
  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-none">
      <CardContent className="flex items-start justify-between gap-3 px-5 py-5">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
          <p className="font-display tnum text-3xl leading-none font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {hint ? <p className="truncate text-[0.68rem] text-muted-foreground/85">{hint}</p> : null}
        </div>
        <span
          aria-hidden="true"
          className={cn('grid size-10 shrink-0 place-items-center rounded-xl border', tones[tone])}
        >
          <Icon className="size-[1.1rem]" strokeWidth={1.8} />
        </span>
      </CardContent>
    </Card>
  );
}
