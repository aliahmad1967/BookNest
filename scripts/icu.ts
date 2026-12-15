/**
 * ICU messages nest literal text inside plural and select branches, as in
 * `{count, plural, =0 {No books} one {{formatted} book} ...}`. A bare "{" scan
 * would mistake those branch words for placeholders. A real placeholder is
 * either `{name}` or `{name, type, ...}`, so its identifier must be followed
 * immediately by `}` or `,`.
 */
export function icuPlaceholders(value: string): Set<string> {
  const names = new Set<string>();

  for (let index = 0; index < value.length; index += 1) {
    if (value[index] !== '{') continue;
    const match = /^\{([a-zA-Z0-9_]+)(?=\s*[,}])/.exec(value.slice(index));
    if (match) names.add(match[1]);
  }

  return names;
}
