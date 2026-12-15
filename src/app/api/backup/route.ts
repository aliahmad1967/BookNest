import { NextResponse } from 'next/server';

import { getCurrentUser } from '@/lib/auth/dal';
import { backupFileName } from '@/lib/backup/paths';
import { createDatabaseBackup } from '@/lib/backup/service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Authenticated download of the local SQLite database. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await createDatabaseBackup();
    const fileName = backupFileName();

    return new Response(
      new Blob([new Uint8Array(data).buffer], { type: 'application/vnd.sqlite3' }),
      {
        headers: {
          'Content-Type': 'application/vnd.sqlite3',
          'Content-Disposition': `attachment; filename="${fileName}"`,
          'Content-Length': String(data.byteLength),
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      },
    );
  } catch (error) {
    console.error('Could not create database backup', error);
    return NextResponse.json({ error: 'Backup failed' }, { status: 500 });
  }
}
