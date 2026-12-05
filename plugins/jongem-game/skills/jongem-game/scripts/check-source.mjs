#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { findGameDir, isSlug, positionals } from './lib.mjs';

/**
 * Fails when a game's source holds a string the upload scan rejects. A comment counts.
 * The page's own index.html is exempt from nothing: keep remote URLs out of it too.
 */
const BANS = [
  { re: /Math\.random\s*\(/, label: 'Math.random' },
  { re: /localStorage/, label: 'localStorage' },
  { re: /sessionStorage/, label: 'sessionStorage' },
  { re: /indexedDB/, label: 'indexedDB' },
  { re: /document\.cookie/, label: 'document.cookie' },
  { re: /\beval\s*\(/, label: 'eval' },
  { re: /new\s+Function\s*\(/, label: 'new Function' },
  { re: /\bhttps?:\/\//, label: 'remote URL' },
  { re: /\.svg\b/, label: 'svg' },
];

const args = process.argv.slice(2);
const [slug] = positionals(args);
if (!isSlug(slug)) {
  console.error('Usage: node check-source.mjs <slug> [--dir <game folder>]');
  process.exit(1);
}

let gameDir;
try {
  gameDir = findGameDir(slug, args);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const found = [];
for (const file of [join(gameDir, 'index.html'), ...walk(join(gameDir, 'src'))]) {
  if (!/\.(ts|tsx|js|mjs|css|html|json)$/.test(file)) continue;
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, index) => {
    for (const ban of BANS) {
      if (ban.re.test(line)) found.push(`${relative(gameDir, file)}:${index + 1}: ${ban.label}`);
    }
  });
}

if (found.length > 0) {
  console.error(found.join('\n'));
  process.exit(1);
}
console.log(`${slug}: source is clean`);

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}
