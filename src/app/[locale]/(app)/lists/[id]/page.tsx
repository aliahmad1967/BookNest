import { BookOpen, ListChecks } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { BidiText } from '@/components/common/bidi-text';
import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { AddListItemForm } from '@/components/lists/add-list-item-form';
import { DeleteListButton } from '@/components/lists/delete-list-button';
import { EditListDialog } from '@/components/lists/edit-list-dialog';
import { ListItemActions } from '@/components/lists/list-item-actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { localizeBook } from '@/lib/catalog/presentation';
import { createFormatter } from '@/lib/format';
import { getReadingList, listBooksAvailableForList } from '@/lib/lists/queries';

export const dynamic = 'force-dynamic';

export default async function ListDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Lists');
  const user = await requireUser();
  const fmt = createFormatter(locale, user);
  const list = await getReadingList(user.id, id);

  if (!list) notFound();

  const available = await listBooksAvailableForList(list.id);
  const options = available
    .map((book) => {
      const presented = localizeBook(book, locale);
      return { id: book.id, label: `${presented.title} — ${presented.author}` };
    })
    .sort((first, second) =>
      new Intl.Collator(locale === 'ar' ? 'ar' : 'en', { sensitivity: 'base' }).compare(
        first.label,
        second.label,
      ),
    );

  return (
    <div>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={list.name}
        description={list.description ?? undefined}
        actions={
          <>
            <EditListDialog listId={list.id} name={list.name} description={list.description} />
            <DeleteListButton listId={list.id} redirectTo="/lists" />
          </>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[1.55fr_1fr]">
        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">
              {t('books')}{' '}
              <span className="text-sm font-normal text-muted-foreground">
                ({fmt.number(list.items.length)})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {list.items.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title={t('emptyListTitle')}
                description={t('emptyListDescription')}
              />
            ) : (
              <ol className="space-y-3">
                {list.items.map((item, index) => {
                  const book = localizeBook(item.book, locale);

                  return (
                    <li
                      key={item.id}
                      className="flex gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                    >
                      <span className="mt-1 w-6 shrink-0 text-center tnum text-xs text-muted-foreground">
                        {fmt.number(index + 1)}
                      </span>

                      <Link href={`/discover/${book.slug}`} className="w-14 shrink-0 self-start">
                        <BookCover
                          slug={book.slug}
                          title={book.title}
                          author={book.author}
                          coverPath={book.coverPath}
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-sm font-semibold">
                          <Link href={`/discover/${book.slug}`} className="hover:underline">
                            <BidiText>{book.title}</BidiText>
                          </Link>
                        </h3>
                        <p className="truncate text-xs text-muted-foreground">
                          <BidiText>{book.author}</BidiText>
                        </p>
                        {item.note ? (
                          <p
                            dir="auto"
                            className="mt-1.5 text-xs leading-relaxed text-muted-foreground"
                          >
                            {item.note}
                          </p>
                        ) : null}
                        <p className="mt-1 text-[0.65rem] text-muted-foreground">
                          {fmt.date(item.createdAt)}
                        </p>
                      </div>

                      <ListItemActions
                        itemId={item.id}
                        title={book.title}
                        isFirst={index === 0}
                        isLast={index === list.items.length - 1}
                      />
                    </li>
                  );
                })}
              </ol>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">{t('addBookTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pt-3 pb-5">
            <AddListItemForm listId={list.id} options={options} />

            <div className="rounded-lg bg-muted/35 px-3 py-2.5">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <ListChecks aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                {t('reorderHint')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
