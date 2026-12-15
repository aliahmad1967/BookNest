import { Search } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from '@/i18n/navigation';
import type { CatalogFilters, CatalogSort } from '@/lib/catalog/queries';
import { CATALOG_SORTS } from '@/lib/catalog/queries';
import type { LocalisedCategory } from '@/lib/catalog/presentation';

const selectClassName =
  'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';

export async function CatalogFilterForm({
  filters,
  categories,
}: {
  filters: CatalogFilters;
  categories: LocalisedCategory[];
}) {
  const t = await getTranslations('Discover');

  return (
    <form
      method="get"
      className="rounded-xl border border-border/80 bg-card p-4 shadow-none sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="grid gap-1.5">
          <label htmlFor="catalog-q" className="text-xs font-medium text-muted-foreground">
            {t('filters.search')}
          </label>
          <Input
            id="catalog-q"
            name="q"
            defaultValue={filters.q}
            placeholder={t('filters.searchPlaceholder')}
            maxLength={80}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="catalog-category" className="text-xs font-medium text-muted-foreground">
            {t('filters.category')}
          </label>
          <select
            id="catalog-category"
            name="category"
            defaultValue={filters.category ?? ''}
            className={selectClassName}
          >
            <option value="">{t('filters.allCategories')}</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="catalog-language" className="text-xs font-medium text-muted-foreground">
            {t('filters.language')}
          </label>
          <select
            id="catalog-language"
            name="language"
            defaultValue={filters.language ?? ''}
            className={selectClassName}
          >
            <option value="">{t('filters.allLanguages')}</option>
            <option value="ar">{t('filters.languageAr')}</option>
            <option value="en">{t('filters.languageEn')}</option>
          </select>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="catalog-sort" className="text-xs font-medium text-muted-foreground">
            {t('filters.sort')}
          </label>
          <select
            id="catalog-sort"
            name="sort"
            defaultValue={filters.sort}
            className={selectClassName}
          >
            {CATALOG_SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {t(`sortOptions.${sort as CatalogSort}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm">
          <Search aria-hidden="true" />
          {t('filters.apply')}
        </Button>
        <Button asChild size="sm" variant="ghost">
          <Link href="/discover">{t('filters.reset')}</Link>
        </Button>
      </div>
    </form>
  );
}
