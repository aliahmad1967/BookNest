'use client';

import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

export function BackupDownloadButton() {
  const t = useTranslations('Settings');

  return (
    <Button asChild size="sm" variant="outline">
      <a href="/api/backup" download>
        <Download aria-hidden="true" />
        {t('downloadBackup')}
      </a>
    </Button>
  );
}
