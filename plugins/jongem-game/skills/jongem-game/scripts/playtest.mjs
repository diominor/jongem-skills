#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { findGameDir, flag, isSlug, positionals, resolveFrom, viteBin } from './lib.mjs';

/**
 * Plays one game in a 390x844 Chromium and fails on console errors.
 * The page contract it relies on:
 *   #stage[data-phase] is "title", "playing", or "result"
 *   buttons named Play and Retry, a .score element on the result screen
 *   window.__jongem.phase in dev, and no __jongem in the production build
 * A Share button is exercised only when the result screen has one.
 * Needs `vite` and `playwright` installed where the game can resolve them.
 */
const usage =
  'Usage: node playtest.mjs <slug> [--dir <game folder>] [--hold <ms>] [--play <file.mjs>] [--timeout <ms>]';
const args = process.argv.slice(2);
const [slug] = positionals(args);
if (!isSlug(slug)) {
  console.error(usage);
  process.exit(1);
}

const holdMs = flag(args, '--hold') === undefined ? null : Number(flag(args, '--hold'));
const playFile = flag(args, '--play');
const playTimeout = Number(flag(args, '--timeout') ?? 60000);

let gameDir;
let vite;
let chromium;
let customPlay = null;
try {
  gameDir = findGameDir(slug, args);
  vite = viteBin(gameDir);
  const playwright = await import(pathToFileURL(resolveFrom(gameDir, 'playwright')).href);
  chromium = playwright.chromium ?? playwright.default?.chromium;
  if (playFile) {
    customPlay = (await import(pathToFileURL(resolve(playFile)).href)).play;
    if (typeof customPlay !== 'function') throw new Error(`${playFile} must export play(page)`);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const out = join(process.cwd(), 'playtest-out', slug);
await mkdir(out, { recursive: true });

const port = await freePort();
const server = spawn(
  process.execPath,
  [vite, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  { cwd: gameDir, detached: true, stdio: ['ignore', 'pipe', 'pipe'] },
);
let log = '';
server.stdout?.on('data', (chunk) => {
  log += chunk;
});
server.stderr?.on('data', (chunk) => {
  log += chunk;
});

const report = {
  slug,
  url: `http://127.0.0.1:${port}/`,
  ok: false,
  score: '',
  errors: [],
  screenshots: [],
  prodHook: 'skipped',
};

try {
  await waitForServer();
  await run();
  report.prodHook = await productionHook();
  report.ok = report.errors.length === 0 && report.prodHook === 'absent';
} catch (error) {
  report.errors.push(error instanceof Error ? error.message : String(error));
} finally {
  stop(server);
}

await writeFile(join(out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (!report.ok) {
  if (log) console.error(log.slice(-2000));
  process.exit(1);
}

async function run() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.on('pageerror', (error) => report.errors.push(`pageerror: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      const text = message.text();
      if (text.includes('favicon')) return;
      report.errors.push(`console: ${text}`);
    });
    await page.goto(report.url, { waitUntil: 'domcontentloaded' });
    // Not network idle: a dev server keeps its socket open.
    await page.waitForFunction(
      () =>
        document.querySelector('#stage')?.dataset.phase === 'title' &&
        window.__jongem?.phase === 'title',
      null,
      { timeout: 10000 },
    );
    await shot(page, '01-title');
    await page.getByRole('button', { name: 'Play' }).click();
    await phase(page, 'playing', 8000);
    await shot(page, '02-playing');
    await playOnce(page);
    report.score = (await page.locator('.score').textContent())?.trim() ?? '';
    if (!/^\d+$/.test(report.score)) report.errors.push(`score was "${report.score}"`);
    await shot(page, '03-result');
    await page.getByRole('button', { name: 'Retry' }).click();
    await phase(page, 'playing', 8000);
    await playOnce(page);
    const share = page.getByRole('button', { name: 'Share' });
    if ((await share.count()) > 0) {
      const download = page.waitForEvent('download', { timeout: 8000 }).catch(() => null);
      await share.click();
      const saved = await download;
      const status = (await page.locator('.status').textContent().catch(() => ''))?.trim() ?? '';
      if (!saved && status.length === 0) report.errors.push('share gave no file and no status');
      await shot(page, '04-share');
    }
  } finally {
    await browser.close();
  }
}

/** From "playing" to "result": a custom path, one hold, or taps until the play ends. */
async function playOnce(page) {
  const box = await page.locator('#stage canvas').boundingBox();
  if (!box) throw new Error('canvas missing');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  if (customPlay) {
    await customPlay(page, { box, x, y });
  } else if (holdMs !== null) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(holdMs);
    await page.mouse.up();
  } else {
    const deadline = Date.now() + playTimeout;
    while (Date.now() < deadline && (await currentPhase(page)) === 'playing') {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.waitForTimeout(80);
      await page.mouse.up();
      await page.waitForTimeout(220);
    }
  }
  await phase(page, 'result', customPlay || holdMs !== null ? playTimeout : 2000);
}

function currentPhase(page) {
  return page.evaluate(() => document.querySelector('#stage')?.dataset.phase ?? '');
}

async function phase(page, name, timeout) {
  await page.waitForFunction(
    (expected) => document.querySelector('#stage')?.dataset.phase === expected,
    name,
    { timeout },
  );
}

async function shot(page, name) {
  const file = `${name}.png`;
  await page.screenshot({ path: join(out, file) });
  report.screenshots.push(file);
}

/** Build production and make sure the dev probe and the SDK stand-in are not in it. */
async function productionHook() {
  const build = spawnSync(process.execPath, [vite, 'build'], { cwd: gameDir, encoding: 'utf8' });
  if (build.status !== 0) return `build failed\n${build.stdout}\n${build.stderr}`;
  for (const file of await walk(join(gameDir, 'dist'))) {
    if (!/\.(js|html|css)$/.test(file)) continue;
    const text = await readFile(file, 'utf8');
    if (text.includes('__jongem') || text.includes('JonGem dev sdk')) return `found in ${file}`;
  }
  return 'absent';
}

async function walk(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else files.push(path);
  }
  return files;
}

function waitForServer() {
  const deadline = Date.now() + 20000;
  return new Promise((done, fail) => {
    const tick = async () => {
      if (server.exitCode !== null) {
        fail(new Error(`dev server exited\n${log}`));
        return;
      }
      try {
        if ((await fetch(report.url)).ok) {
          done();
          return;
        }
      } catch {
        // Vite is still binding the port.
      }
      if (Date.now() > deadline) {
        fail(new Error(`dev server did not answer\n${log}`));
        return;
      }
      setTimeout(tick, 200);
    };
    tick();
  });
}

function stop(child) {
  if (!child.pid) return;
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    child.kill('SIGTERM');
  }
}

function freePort() {
  return new Promise((done, fail) => {
    const probe = createServer();
    probe.once('error', fail);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      const number = address && typeof address === 'object' ? address.port : 0;
      probe.close(() => done(number));
    });
  });
}
