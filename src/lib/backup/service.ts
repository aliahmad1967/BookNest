import 'server-only';

import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { PrismaClient } from '@prisma/client';

import { prisma } from '@/lib/db/prisma';

import { backupsDirectory, databaseFilePath, safetyBackupFileName } from './paths';

export const MAX_BACKUP_BYTES = 100 * 1024 * 1024;

const SQLITE_HEADER = 'SQLite format 3\0';
const REQUIRED_TABLES = ['User', 'Book', 'LibraryEntry', 'Session'] as const;

export type RestoreResult = { ok: true; safetyBackup: string } | { ok: false; code: string };

async function checkpoint(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe('PRAGMA wal_checkpoint(TRUNCATE);');
  } catch {
    // The database may be empty or not in WAL mode; copying still works.
  }
}

/**
 * Produces a consistent snapshot of the live database. The route streams the
 * bytes back as a download; nothing leaves the machine.
 */
export async function createDatabaseBackup(): Promise<Uint8Array> {
  await checkpoint();
  const file = databaseFilePath();

  if (!existsSync(file)) throw new Error('Database file not found');

  return new Uint8Array(await readFile(file));
}

function isSqliteFile(bytes: Uint8Array): boolean {
  const header = new TextDecoder('latin1').decode(bytes.slice(0, SQLITE_HEADER.length));
  return header === SQLITE_HEADER;
}

async function validateSqliteDatabase(filePath: string): Promise<boolean> {
  const url = `file:${filePath.replace(/\\/g, '/')}`;
  const probe = new PrismaClient({ datasourceUrl: url });

  try {
    const rows = await probe.$queryRawUnsafe<Array<{ name: string }>>(
      "SELECT name FROM sqlite_master WHERE type = 'table'",
    );
    const tables = new Set(rows.map((row) => row.name));
    return REQUIRED_TABLES.every((table) => tables.has(table));
  } catch {
    return false;
  } finally {
    await probe.$disconnect().catch(() => undefined);
  }
}

/**
 * Restores an uploaded SQLite file. The current database is copied to
 * `backups/pre-restore-*.db` first, so a bad restore can be undone by hand.
 *
 * Restoring disconnects Prisma briefly and replaces the file; on a local,
 * single-reader deployment that is the simplest correct approach.
 */
export async function restoreDatabaseBackup(bytes: Uint8Array): Promise<RestoreResult> {
  if (!isSqliteFile(bytes)) return { ok: false, code: 'errors.backupInvalidFile' };

  const directory = backupsDirectory();
  await mkdir(directory, { recursive: true });

  const temporary = join(directory, `.restore-${Date.now()}.db`);
  const safetyName = safetyBackupFileName();
  const safetyPath = join(directory, safetyName);

  try {
    await writeFile(temporary, bytes);

    if (!(await validateSqliteDatabase(temporary))) {
      return { ok: false, code: 'errors.backupInvalidDatabase' };
    }

    await checkpoint();

    const databaseFile = databaseFilePath();
    if (existsSync(databaseFile)) {
      await copyFile(databaseFile, safetyPath);
    }

    await prisma.$disconnect();

    for (const suffix of ['-wal', '-shm', '-journal']) {
      await rm(`${databaseFile}${suffix}`, { force: true });
    }

    await copyFile(temporary, databaseFile);
    await prisma.$connect();

    return { ok: true, safetyBackup: safetyName };
  } catch (error) {
    console.error('Database restore failed', error);
    await prisma.$connect().catch(() => undefined);
    return { ok: false, code: 'errors.restoreFailed' };
  } finally {
    await rm(temporary, { force: true });
  }
}
