import { resolve } from 'node:path';

/**
 * BookNest stores a single SQLite file. Prisma resolves `file:./name.db`
 * relative to the schema directory, so the app does the same here.
 */
export function databaseFilePath(): string {
  const url = process.env.DATABASE_URL ?? 'file:./dev.db';

  if (!url.startsWith('file:')) {
    throw new Error('BookNest only supports SQLite file databases');
  }

  const raw = url.slice('file:'.length).split('?')[0];
  return resolve(process.cwd(), 'prisma', raw);
}

export function backupsDirectory(): string {
  return resolve(process.cwd(), 'backups');
}

export function backupFileName(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    '-',
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join('');

  return `booknest-backup-${stamp}.db`;
}

export function safetyBackupFileName(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    '-',
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join('');

  return `pre-restore-${stamp}.db`;
}
