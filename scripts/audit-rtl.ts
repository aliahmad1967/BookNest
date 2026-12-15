import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

/**
 * Physical direction utilities in a bidi product are usually a bug.
 * This audit allows the handful of intentional cases inside Radix wrappers
 * (sheet/dialog positioning) and reports everything else.
 */

const root = resolve(process.cwd());
const srcDir = join(root, 'src');
const allowDir = join(srcDir, 'components', 'ui');

const files: string[] = [];
function walk(dir: string) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(tsx?|css)$/.test(entry)) files.push(full);
  }
}
walk(srcDir);

const patterns = [
  {
    name: 'margin (ml-/mr-)',
    regex: /(?<![\w-])-?(?:ml|mr)-(?:\[[^\]]+\]|\d+(?:\.\d+)?|px|auto)/g,
  },
  {
    name: 'padding (pl-/pr-)',
    regex: /(?<![\w-])-?(?:pl|pr)-(?:\[[^\]]+\]|\d+(?:\.\d+)?|px)/g,
  },
  {
    name: 'offset (left-/right-)',
    regex: /(?<![\w-])-?(?:left|right)-(?:\[[^\]]+\]|\d+(?:\.\d+)?|px|auto|full)/g,
  },
  {
    name: 'border side (border-l/border-r)',
    regex: /(?<![\w-])border-[lr](?![\w-])/g,
  },
  {
    name: 'radius side (rounded-l/rounded-r)',
    regex: /(?<![\w-])rounded-[lr](?:-[a-z0-9]+)?(?=[\s"'`]|$)/g,
  },
  {
    name: 'text alignment (text-left/text-right)',
    regex: /(?<![\w-])text-(?:left|right)(?![\w-])/g,
  },
];

type Finding = { file: string; line: number; pattern: string; match: string; text: string };
const findings: Finding[] = [];

for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);

  lines.forEach((text, index) => {
    if (/^\s*(\*|\/\/)/.test(text)) return;
    if (
      text.includes('data-[side=') ||
      text.includes('slide-in-from-') ||
      text.includes('slide-out-to-')
    ) {
      return;
    }

    for (const pattern of patterns) {
      pattern.regex.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.regex.exec(text))) {
        findings.push({
          file: relative(root, file),
          line: index + 1,
          pattern: pattern.name,
          match: match[0],
          text: text.trim(),
        });
      }
    }
  });
}

const violations = findings.filter((finding) => !finding.file.startsWith(relative(root, allowDir)));

for (const finding of violations) {
  console.error(`✖ ${finding.file}:${finding.line} — ${finding.pattern}: "${finding.match}"`);
}

if (findings.length > violations.length) {
  console.log(
    `• ${findings.length - violations.length} intentional physical class(es) inside src/components/ui.`,
  );
}

if (violations.length > 0) {
  console.error(
    `\nRTL audit failed with ${violations.length} violation(s). Use logical utilities (ms/me/ps/pe/start/end).`,
  );
  process.exit(1);
}

console.log(`✓ RTL audit passed — no physical direction utilities outside src/components/ui.`);
