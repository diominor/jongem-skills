#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { findGameDir, flag, isSlug, positionals } from './lib.mjs';

/**
 * Headless balance. Loads the game's src/sim.(ts|js|mjs), which exports
 *   createWorld(random)    -> { state(), step(inputBits) -> { score, over } }
 *   createPolicies(random) -> [{ name, act(state, stepIndex) -> inputBits }]
 * Each policy plays every seed. The world RNG restarts from the seed for each policy, and the
 * policy RNG is a second stream, so a tuning change is compared on the same decisions.
 * A TypeScript sim needs Node's type stripping: run with `node --experimental-strip-types`
 * on Node 22, or plain `node` on 23.6 and later.
 */
const args = process.argv.slice(2);
const [slug] = positionals(args);
const seeds = Number(flag(args, '--seeds') ?? 40);
const maxSteps = Number(flag(args, '--max-steps') ?? 600);
const baselinePath = flag(args, '--baseline');
const outPath = flag(args, '--out');

if (!isSlug(slug) || !Number.isInteger(seeds) || seeds < 1 || !Number.isInteger(maxSteps)) {
  console.error(
    'Usage: node balance.mjs <slug> [--dir <game folder>] [--seeds 40] [--max-steps 600] [--baseline file] [--out file]',
  );
  process.exit(1);
}

let simPath;
try {
  const gameDir = findGameDir(slug, args);
  simPath = ['sim.ts', 'sim.js', 'sim.mjs']
    .map((name) => join(gameDir, 'src', name))
    .find((path) => existsSync(path));
  if (!simPath) throw new Error(`no src/sim.ts in ${gameDir}`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

let sim;
try {
  sim = await import(pathToFileURL(simPath).href);
} catch (error) {
  if (error?.code === 'ERR_UNKNOWN_FILE_EXTENSION') {
    console.error('This Node cannot load .ts. Run: node --experimental-strip-types balance.mjs ...');
    process.exit(1);
  }
  throw error;
}

const report = measure();

if (baselinePath) {
  console.log(compare(JSON.parse(await readFile(baselinePath, 'utf8')), report));
}
const json = `${JSON.stringify(report, null, 2)}\n`;
if (outPath) {
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, json);
}
console.log(json);

function measure() {
  const buckets = new Map();
  for (let seed = 1; seed <= seeds; seed += 1) {
    for (const policy of sim.createPolicies(mulberry32(seed + 0x9e3779b9))) {
      const world = sim.createWorld(mulberry32(seed));
      let score = 0;
      let steps = 0;
      while (steps < maxSteps) {
        const next = world.step(policy.act(world.state(), steps));
        steps += 1;
        score = next.score;
        if (next.over) break;
      }
      const bucket = buckets.get(policy.name) ?? { score: [], steps: [] };
      bucket.score.push(score);
      bucket.steps.push(steps);
      buckets.set(policy.name, bucket);
    }
  }
  const policies = {};
  for (const [name, bucket] of buckets) {
    policies[name] = { score: distribution(bucket.score), steps: distribution(bucket.steps) };
  }
  return { slug, seeds, maxSteps, policies };
}

function compare(before, after) {
  const lines = [`# ${after.slug} balance, same seeds`];
  for (const [name, next] of Object.entries(after.policies)) {
    const prev = before.policies[name];
    if (!prev) {
      lines.push(`${name}: new`);
      continue;
    }
    for (const key of ['score', 'steps']) {
      const delta = next[key].p50 - prev[key].p50;
      const signed = delta > 0 ? `+${delta}` : String(delta);
      lines.push(`${name}: ${key} p50 ${prev[key].p50} -> ${next[key].p50} (${signed})`);
    }
  }
  return lines.join('\n');
}

function distribution(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))];
  return {
    n: sorted.length,
    min: sorted[0],
    p50: at(0.5),
    p90: at(0.9),
    max: sorted[sorted.length - 1],
    mean: sorted.reduce((total, value) => total + value, 0) / sorted.length,
  };
}

/** Mulberry32. Sims use this. A live play uses the SDK's random only. */
function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
