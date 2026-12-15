import { ListChecks } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { CreateListDialog } from '@/components/lists/create-list-dialog';
import { DeleteListButton } from '@/components/lists/delete-list-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { createFormatter } from '@/lib/format';
import { listReadingLists } from '@/lib/lists/queries';

export const dynamic = 'force-dynamic';

export default async function ListsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Lists');
  const user = await requireUser();
  const fmt = createFormatter(locale, user);
  const lists = await listReadingLists(user.id);

  return (
    <div>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('pageDescription')}
        actions={<CreateListDialog />}
      />

      {lists.length === 0 ? (
        <Card className="gap-0 py-0 shadow-none">
          <CardContent className="px-5 py-5 sm:px-6 sm:py-6">
            <EmptyState
              icon={ListChecks}
              title={t('emptyTitle')}
              description={t('emptyDescription')}
            />
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {lists.map((list) => (
            <li key={list.id}>
              <Card className="flex h-full flex-col gap-0 py-0 shadow-none">
                <CardContent className="flex flex-1 flex-col gap-3 px-5 py-5">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                    >
                      <ListChecks className="size-4" strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-display text-base font-semibold">
                        <Link href={`/lists/${list.id}`} className="hover:underline">
                          {list.name}
                        </Link>
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {t('bookCount', {
                          count: list._count.items,
                          formatted: fmt.number(list._count.items),
                        })}
                      </p>
                    </div>
                    <DeleteListButton listId={list.id} withLabel={false} />
                  </div>

                  {list.description ? (
                    <p
                      dir="auto"
                      className="line-clamp-3 text-sm leading-relaxed text-muted-foreground"
                    >
                      {list.description}
                    </p>
                  ) : null}

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <span className="text-[0.68rem] text-muted-foreground">
                      {fmt.date(list.updatedAt)}
                    </span>
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/lists/${list.id}`}>{t('view')}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
