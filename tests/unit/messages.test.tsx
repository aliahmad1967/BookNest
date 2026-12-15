import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { icuPlaceholders } from '../../scripts/icu';

type Json = Record<string, unknown>;

function flatten(value: Json, prefix = '', out: Record<string, string> = {}) {
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      flatten(entry as Json, path, out);
    } else {
      out[path] = String(entry);
    }
  }
  return out;
}

function read(locale: 'ar' | 'en') {
  const file = resolve(process.cwd(), 'messages', `${locale}.json`);
  return flatten(JSON.parse(readFileSync(file, 'utf8')) as Json);
}

function placeholders(value: string) {
  return Array.from(icuPlaceholders(value)).sort();
}

const ar = read('ar');
const en = read('en');

describe('message dictionaries', () => {
  it('exposes the same keys in both languages', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  });

  it('has no empty translations', () => {
    for (const [key, value] of Object.entries(ar)) {
      expect(value.trim(), `ar.${key}`).not.toBe('');
    }
    for (const [key, value] of Object.entries(en)) {
      expect(value.trim(), `en.${key}`).not.toBe('');
    }
  });

  it('keeps ICU placeholders aligned', () => {
    for (const key of Object.keys(ar)) {
      expect(placeholders(ar[key]), `placeholders for ${key}`).toEqual(placeholders(en[key]));
    }
  });
});
