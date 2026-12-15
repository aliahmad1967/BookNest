import { extname } from 'node:path';

import { getCurrentUser } from '@/lib/auth/dal';
import { AVATAR_MIME, readAvatarFile } from '@/lib/profile/avatar';
import { readCoverFile } from '@/lib/catalog/covers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = { ...AVATAR_MIME };

/**
 * Serves locally uploaded files. Avatars are private to their owner; book
 * covers are readable by any signed-in user (the catalogue is shared locally).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ segments: string[] }> },
) {
  const user = await getCurrentUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  const { segments } = await params;
  if (segments.length !== 2) return new Response('Not found', { status: 404 });

  const [folder, fileName] = segments;

  let data: Uint8Array | null = null;
  if (folder === 'avatars') {
    if (!fileName.startsWith(`${user.id}-`)) {
      return new Response('Not found', { status: 404 });
    }
    data = await readAvatarFile(fileName);
  } else if (folder === 'covers') {
    data = await readCoverFile(fileName);
  } else {
    return new Response('Not found', { status: 404 });
  }

  if (!data) return new Response('Not found', { status: 404 });

  const extension = extname(fileName).slice(1).toLowerCase();
  const contentType = MIME[extension] ?? 'application/octet-stream';

  return new Response(new Blob([new Uint8Array(data).buffer], { type: contentType }), {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
