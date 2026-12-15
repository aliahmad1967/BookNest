'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { LoaderCircle, RotateCcw, ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { initialActionResult } from '@/lib/action-result';
import { restoreBackupAction } from '@/lib/backup/actions';

export function RestoreBackupForm() {
  const t = useTranslations('Settings');
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(restoreBackupAction, initialActionResult);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.restored'));
      formRef.current?.reset();
      window.setTimeout(() => {
        setConfirmed(false);
        window.location.reload();
      }, 1200);
    }
    if (state.status === 'error') toast.error(t(state.code ?? 'errors.restoreFailed'));
  }, [state, t]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
          {t('restoreWarning')}
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="backup-file">{t('backupFile')}</Label>
        <Input
          id="backup-file"
          name="backup"
          type="file"
          accept=".db,application/vnd.sqlite3,application/x-sqlite3"
          required
          className="max-w-80 cursor-pointer file:cursor-pointer"
        />
      </div>

      <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Checkbox
          checked={confirmed}
          onCheckedChange={(value) => setConfirmed(value === true)}
          className="mt-0.5"
        />
        <span>{t('restoreConfirm')}</span>
      </label>

      <Button type="submit" size="sm" variant="destructive" disabled={pending || !confirmed}>
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <RotateCcw aria-hidden="true" />
        )}
        {t('restore')}
      </Button>
    </form>
  );
}
