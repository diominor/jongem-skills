import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

export const SLUG = /^[a-z][a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSlug(value) {
  return typeof value === 'string' && value.length <= 40 && SLUG.test(value);
}

/** `--name value` from argv, or undefined. */
export function flag(args, name) {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}

/** Arguments that are neither a flag nor a flag's value. Every flag here takes one value. */
export function positionals(args) {
  const found = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index].startsWith('--')) index += 1;
    else found.push(args[index]);
  }
  return found;
}

/**
 * Where a game lives. `--dir` wins. Otherwise, from the current directory:
 * games/<slug>, then <slug>, then the current directory itself when its game.json names the slug.
 */
export function findGameDir(slug, args, cwd = process.cwd()) {
  const explicit = flag(args, '--dir');
  if (explicit) return resolve(cwd, explicit);
  for (const candidate of [join(cwd, 'games', slug), join(cwd, slug)]) {
    if (existsSync(join(candidate, 'game.json'))) return candidate;
  }
  try {
    const here = JSON.parse(readFileSync(join(cwd, 'game.json'), 'utf8'));
    if (here.slug === slug) return cwd;
  } catch {
    // The current directory is not a game.
  }
  throw new Error(
    `no game.json for "${slug}" in games/${slug}, ${slug}, or the current directory. Pass --dir <path>.`,
  );
}

/** The spec file. `--spec` wins. Otherwise docs/games/<slug>.md, then SPEC.md beside game.json. */
export function findSpec(slug, gameDir, args, cwd = process.cwd()) {
  const explicit = flag(args, '--spec');
  if (explicit) return resolve(cwd, explicit);
  for (const candidate of [join(cwd, 'docs', 'games', `${slug}.md`), join(gameDir, 'SPEC.md')]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

/** Resolve a dependency the way the game would, then the way the current directory would. */
export function resolveFrom(gameDir, request, cwd = process.cwd()) {
  for (const base of [gameDir, cwd]) {
    try {
      return createRequire(join(base, 'package.json')).resolve(request);
    } catch {
      // Try the next base.
    }
  }
  throw new Error(`"${request}" is not installed. Run the package manager's install first.`);
}

/** Path of the Vite CLI the game depends on. Works for npm, pnpm, yarn, and bun installs. */
export function viteBin(gameDir) {
  const manifest = resolveFrom(gameDir, 'vite/package.json');
  return join(dirname(manifest), 'bin', 'vite.js');
}
