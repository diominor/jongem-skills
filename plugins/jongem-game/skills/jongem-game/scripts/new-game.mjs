#!/usr/bin/env node
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { flag, isSlug, positionals } from './lib.mjs';

/**
 * Copy the standalone starter into a new game folder and the spec template beside it.
 * The starter has no shared kit: its play shell is src/shell.ts.
 * A repo that already has its own scaffold command should use that instead.
 */
const TITLE = /^[\p{L}\p{N}][\p{L}\p{N} .,'!&-]{0,39}$/u;
const usage =
  'Usage: node new-game.mjs <slug> "Title" [--dir games/<slug>] [--spec docs/games/<slug>.md]';

const args = process.argv.slice(2);
const [slug, ...titleParts] = positionals(args);
const title = titleParts.join(' ').trim();

try {
  if (!isSlug(slug)) {
    throw new Error(`slug must be 2-40 chars: lowercase letters, digits, single hyphens\n${usage}`);
  }
  if (!TITLE.test(title)) throw new Error(`title must be 1-40 characters, without quotes\n${usage}`);
  const cwd = process.cwd();
  const templates = join(dirname(fileURLToPath(import.meta.url)), '..', 'templates');
  const gameDir = resolve(cwd, flag(args, '--dir') ?? join('games', slug));
  const specPath = resolve(cwd, flag(args, '--spec') ?? join('docs', 'games', `${slug}.md`));
  await expectMissing(gameDir);
  await expectMissing(specPath);
  await copyReplaced(join(templates, 'game'), gameDir);
  await mkdir(dirname(specPath), { recursive: true });
  await writeFile(specPath, replaced(await readFile(join(templates, 'spec.md'), 'utf8')));
  const shown = relative(cwd, gameDir) || '.';
  console.log(`Created ${gameDir}`);
  console.log(`Created ${specPath}`);
  console.log('');
  console.log('Next: fill the spec before the logic.');
  console.log(`  cd ${shown} && npm install   (or pnpm, yarn, bun)`);
  console.log(`  edit ${relative(cwd, specPath)}`);
  console.log(`  edit ${join(shown, 'src', 'logic.ts')}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

function replaced(text) {
  return text.replaceAll('__SLUG__', slug).replaceAll('__TITLE__', title);
}

async function expectMissing(path) {
  try {
    await stat(path);
  } catch (error) {
    if (error && error.code === 'ENOENT') return;
    throw error;
  }
  throw new Error(`already exists: ${path}`);
}

async function copyReplaced(fromDir, toDir) {
  await mkdir(toDir, { recursive: true });
  for (const entry of await readdir(fromDir, { withFileTypes: true })) {
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) await copyReplaced(from, to);
    else if (entry.isFile()) await writeFile(to, replaced(await readFile(from, 'utf8')));
  }
}
