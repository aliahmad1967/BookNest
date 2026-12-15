import type { z } from 'zod';

/**
 * Result shape shared by the module server actions. Errors are translation
 * keys (resolved by the calling component) rather than English strings, so the
 * UI stays fully localisable.
 */
export type ActionResult =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; code: string; fields?: Record<string, string> };

export const initialActionResult: ActionResult = { status: 'idle' };

/** Keep only the first message for each field so forms show one clear error. */
export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !fields[key]) {
      fields[key] = issue.message;
    }
  }

  return fields;
}
