import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { icuPlaceholders } from './icu';

type Json = Record<string, unknown>;

const root = resolve(process.cwd());
const locales = ['ar', 'en'] as const;

function flatten(value: Json, prefix = '', out = new Map<string, string>()) {
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      flatten(entry as Json, path, out);
    } else if (typeof entry === 'string') {
      out.set(path, entry);
    } else {
      out.set(path, String(entry));
    }
  }
  return out;
}

function placeholders(value: string) {
  return icuPlaceholders(value);
}

const dictionaries = new Map<string, Map<string, string>>();

for (const locale of locales) {
  const file = resolve(root, 'messages', `${locale}.json`);
  dictionaries.set(locale, flatten(JSON.parse(readFileSync(file, 'utf8')) as Json));
}

const [primary, ...others] = locales;
const base = dictionaries.get(primary)!;
let problems = 0;

for (const locale of others) {
  const compare = dictionaries.get(locale)!;

  for (const key of base.keys()) {
    if (!compare.has(key)) {
      console.error(`✖ ${locale}: missing key "${key}"`);
      problems += 1;
    }
  }

  for (const key of compare.keys()) {
    if (!base.has(key)) {
      console.error(`✖ ${primary}: missing key "${key}" (present in ${locale})`);
      problems += 1;
    }
  }

  for (const [key, value] of base) {
    const other = compare.get(key);
    if (other === undefined) continue;

    if (!value.trim() || !other.trim()) {
      console.error(`✖ "${key}": empty value in ${!value.trim() ? primary : locale}`);
      problems += 1;
    }

    const expected = placeholders(value);
    const actual = placeholders(other);
    const missing = [...expected].filter((token) => !actual.has(token));
    const extra = [...actual].filter((token) => !expected.has(token));

    if (missing.length || extra.length) {
      console.error(
        `✖ "${key}": placeholder mismatch (${locale} missing [${missing.join(', ')}], extra [${extra.join(', ')}])`,
      );
      problems += 1;
    }
  }
}

for (const [locale, entries] of dictionaries) {
  for (const [key, value] of entries) {
    if (!value.trim()) {
      console.error(`✖ ${locale}: "${key}" is empty`);
      problems += 1;
    }
  }
}

if (problems > 0) {
  console.error(`\ni18n check failed with ${problems} problem(s).`);
  process.exit(1);
}

console.log(`✓ i18n check passed — ${base.size} keys aligned across ${locales.join(', ')}.`);
