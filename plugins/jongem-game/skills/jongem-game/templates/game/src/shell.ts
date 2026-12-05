/**
 * Play shell for a JonGem game that has no shared kit.
 *
 * It owns the 540x960 stage, one pointer (Space mirrors it), the title, play, and result
 * screens, the score SDK call order, and the four lifecycle events. Rules stay in logic.ts
 * and pixels in draw.ts. A repo with several games should move this file into a shared
 * package instead of copying it per game.
 */

export const LOGICAL_WIDTH = 540;
export const LOGICAL_HEIGHT = 960;

/** The surface of the score SDK the page loads from /sdk/v1.js. The platform owns it. */
export interface JonGemSdk {
  ready(): void;
  start(onBegin?: () => void): void;
  progress(board: string, value: number): void;
  score(board: string, value: number): void;
  end(): void;
  random(): number;
  tick(input: number): number;
  save?(data: unknown): Promise<void>;
  load?(): Promise<unknown>;
}

declare global {
  interface Window {
    JonGem?: JonGemSdk;
  }
}

export interface PointerInput {
  down: boolean;
  pressed: boolean;
  released: boolean;
  x: number;
  y: number;
}

export interface GameSession {
  readonly width: number;
  readonly height: number;
  /** Finish the play with a whole-number score. */
  end(score: number): void;
  /** Report the score so far. Sent at most every 200 ms. */
  progress(value: number): void;
  /** The only source of chance in a live play. Call it after the play has started. */
  random(): number;
}

export interface GameHooks {
  /** Runs again on retry. draw() can run once before the first start, for the title backdrop. */
  start(session: GameSession): void;
  update(dt: number, input: PointerInput, session: GameSession): void;
  draw(ctx: CanvasRenderingContext2D, session: GameSession): void;
}

export interface MountOptions {
  slug: string;
  title: string;
  /** The rule in one sentence. Shown on the title screen. */
  howTo: string;
  /** Scoreboard id declared in game.json. */
  board: string;
  game: GameHooks;
  /** Read-only snapshot for the dev probe. */
  state?: () => unknown;
  /**
   * Fixed updates per second, 1 to 120, for a replayable board. The shell waits for the
   * SDK's begin callback, then calls the SDK tick once per step before update.
   */
  stepHz?: number;
  /** Bits stored for that step. Defaults to 1 while the pointer or Space is held. */
  inputBits?: (input: PointerInput) => number;
}

type Phase = 'title' | 'playing' | 'result';

const SLUG = /^[a-z][a-z0-9]+(?:-[a-z0-9]+)*$/;
const BOARD_ID = /^[a-z][a-z0-9_]{0,31}$/;
const MAX_INPUT = 0xff_ffff;
const MAX_STEPS_PER_FRAME = 5;
const PROGRESS_GAP_MS = 200;

/** Whole numbers the SDK accepts: 0 to 2^53-1. */
export function isScoreValue(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0);
}

/** Bits a dev probe or a sim policy sends: 1 held, 2 pressed, 4 released. */
export function inputFromBits(bits: number): PointerInput {
  const down = (bits & 1) !== 0;
  return {
    x: LOGICAL_WIDTH / 2,
    y: LOGICAL_HEIGHT / 2,
    down,
    pressed: (bits & 2) !== 0 && down,
    released: (bits & 4) !== 0 && !down,
  };
}

export function mountGame(options: MountOptions): void {
  if (options.slug.length > 40 || !SLUG.test(options.slug)) {
    throw new Error(`bad slug: ${options.slug}`);
  }
  if (!BOARD_ID.test(options.board)) throw new Error(`bad board id: ${options.board}`);
  const stepHz = options.stepHz;
  if (stepHz !== undefined && (!Number.isInteger(stepHz) || stepHz < 1 || stepHz > 120)) {
    throw new Error('stepHz must be an integer from 1 to 120');
  }

  const root = document.getElementById('stage');
  if (!root) throw new Error('missing #stage');
  document.title = options.title;

  const canvas = document.createElement('canvas');
  canvas.width = LOGICAL_WIDTH;
  canvas.height = LOGICAL_HEIGHT;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas 2d unavailable');

  const titleHud = hud();
  const heading = document.createElement('h1');
  heading.textContent = options.title;
  const copy = document.createElement('p');
  copy.textContent = options.howTo;
  const playButton = button('Play');
  titleHud.panel.append(heading, copy, playButton);

  const resultHud = hud();
  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = 'Score';
  const scoreText = document.createElement('p');
  scoreText.className = 'score';
  const retryButton = button('Retry');
  resultHud.panel.append(eyebrow, scoreText, retryButton);

  root.replaceChildren(canvas, titleHud.element, resultHud.element);

  // A missing SDK (a plain file preview, for example) leaves the game playable and unranked.
  const sdk = readSdk();
  const pointer = createPointer(canvas);
  sdk?.ready();

  let phase: Phase = 'title';
  let raf = 0;
  let playId = 0;
  let last = 0;
  let accumulator = 0;
  let pendingScore: number | null = null;
  let lastScore = 0;
  let startedAt = 0;
  let lastProgress = 0;
  let keyDown = false;
  let keyPressed = false;
  let keyReleased = false;

  const tick = (input: PointerInput) => {
    const bits = options.inputBits?.(input) ?? (input.down ? 1 : 0);
    sdk?.tick(Number.isSafeInteger(bits) && bits >= 0 && bits <= MAX_INPUT ? bits : 0);
  };

  const session: GameSession = {
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    end(score) {
      const whole = Math.round(score);
      pendingScore = isScoreValue(whole) ? whole : 0;
    },
    progress(value) {
      const whole = Math.round(value);
      const now = Date.now();
      if (!isScoreValue(whole) || now - lastProgress < PROGRESS_GAP_MS) return;
      lastProgress = now;
      sdk?.progress(options.board, whole);
    },
    random() {
      // No SDK means no seed. A constant keeps the bundle free of other random sources.
      return sdk?.random() ?? 0;
    },
  };

  const show = (next: Phase) => {
    phase = next;
    root.dataset.phase = next;
    titleHud.element.hidden = next !== 'title';
    resultHud.element.hidden = next !== 'result';
  };

  const paint = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(canvas.width / LOGICAL_WIDTH, 0, 0, canvas.height / LOGICAL_HEIGHT, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    options.game.draw(ctx, session);
  };

  const finish = (score: number) => {
    if (phase === 'result') return;
    cancelAnimationFrame(raf);
    sdk?.score(options.board, score);
    sdk?.end();
    lastScore = score;
    track(options.slug, 'game_end', {
      score,
      duration_ms: Math.max(0, Math.round(performance.now() - startedAt)),
    });
    scoreText.textContent = String(score);
    show('result');
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const snap = pointer.snapshot();
    const down = snap.down || keyDown;
    const input: PointerInput = {
      x: snap.x,
      y: snap.y,
      down,
      pressed: (snap.pressed || keyPressed) && down,
      released: (snap.released || keyReleased) && !down,
    };
    keyPressed = false;
    keyReleased = false;

    if (stepHz === undefined) {
      options.game.update(dt, input, session);
    } else {
      // Extra time beyond the cap is dropped, so a backgrounded tab cannot fast-forward a run.
      const step = 1 / stepHz;
      accumulator += dt;
      let steps = 0;
      while (accumulator >= step && steps < MAX_STEPS_PER_FRAME && pendingScore === null) {
        accumulator -= step;
        steps += 1;
        tick(input);
        options.game.update(step, input, session);
      }
      if (steps === MAX_STEPS_PER_FRAME) accumulator = 0;
    }

    paint();
    if (pendingScore !== null) {
      finish(pendingScore);
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  const begin = (kind: 'start' | 'retry') => {
    if (phase === 'playing') return;
    if (kind === 'retry') track(options.slug, 'retry', { score: lastScore });
    playId += 1;
    const id = playId;
    pendingScore = null;
    accumulator = 0;
    pointer.reset();
    keyDown = false;
    keyPressed = false;
    keyReleased = false;
    show('playing');
    playButton.blur();

    const startLoop = () => {
      if (id !== playId) return;
      options.game.start(session);
      track(options.slug, 'game_start', {});
      startedAt = performance.now();
      last = startedAt;
      paint();
      raf = requestAnimationFrame(frame);
    };

    if (stepHz === undefined) {
      sdk?.start();
      startLoop();
    } else if (sdk) {
      sdk.start(startLoop);
    } else {
      startLoop();
    }
  };

  playButton.addEventListener('click', () => begin('start'));
  retryButton.addEventListener('click', () => begin('retry'));

  window.addEventListener('keydown', (event) => {
    if (event.repeat || event.code !== 'Space' || phase !== 'playing') return;
    event.preventDefault();
    if (!keyDown) keyPressed = true;
    keyDown = true;
  });
  window.addEventListener('keyup', (event) => {
    if (event.code !== 'Space' || !keyDown) return;
    keyDown = false;
    keyReleased = true;
  });

  new ResizeObserver(() => {
    if (phase !== 'playing') paint();
  }).observe(root);

  // Vite replaces this with false in a production build, so the probe drops out of the bundle.
  // The playtest reads a canvas game through it.
  if (import.meta.env.DEV) {
    const probe = {
      get phase() {
        return phase;
      },
      state() {
        return options.state?.() ?? null;
      },
      step(bits = 0) {
        if (phase !== 'playing') return options.state?.() ?? null;
        const input = inputFromBits(bits);
        if (stepHz !== undefined) tick(input);
        options.game.update(1 / (stepHz ?? 60), input, session);
        paint();
        if (pendingScore !== null) finish(pendingScore);
        return options.state?.() ?? null;
      },
      // The dev SDK stand-in's fixed seed. The hub's real seed never leaves the SDK.
      seed: '12345678',
    };
    Object.defineProperty(window, '__jongem', { configurable: true, value: probe });
  }

  show('title');
  paint();
}

function readSdk(): JonGemSdk | null {
  const sdk = window.JonGem;
  if (!sdk) return null;
  for (const name of ['ready', 'start', 'score', 'end'] as const) {
    if (typeof sdk[name] !== 'function') return null;
  }
  return sdk;
}

/**
 * Lifecycle events only: game_start, game_end, retry. The hub may ignore them today.
 * A game must not fetch an analytics host, and must not post a message per frame.
 */
function track(game: string, name: string, data: Record<string, string | number>): void {
  if (window.parent === window) return;
  window.parent.postMessage(
    { source: 'jongem-games', type: 'track', name, data: { game, ...data } },
    '*',
  );
}

function createPointer(canvas: HTMLCanvasElement): { snapshot(): PointerInput; reset(): void } {
  let down = false;
  let pressed = false;
  let released = false;
  let x = LOGICAL_WIDTH / 2;
  let y = LOGICAL_HEIGHT / 2;
  let activeId: number | null = null;

  const place = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    x = clamp(((event.clientX - rect.left) / rect.width) * LOGICAL_WIDTH, LOGICAL_WIDTH);
    y = clamp(((event.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT, LOGICAL_HEIGHT);
  };

  canvas.addEventListener('pointerdown', (event) => {
    if (activeId !== null || event.button !== 0) return;
    activeId = event.pointerId;
    down = true;
    pressed = true;
    place(event);
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // The pointer can already be gone. The press still counts.
    }
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId === activeId) place(event);
  });
  const release = (event: PointerEvent) => {
    if (event.pointerId !== activeId) return;
    place(event);
    down = false;
    released = true;
    activeId = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    snapshot() {
      const input = { down, pressed, released, x, y };
      pressed = false;
      released = false;
      return input;
    },
    reset() {
      down = false;
      pressed = false;
      released = false;
      activeId = null;
    },
  };
}

function clamp(value: number, max: number): number {
  return Math.min(max, Math.max(0, value));
}

function hud(): { element: HTMLElement; panel: HTMLElement } {
  const element = document.createElement('section');
  element.className = 'hud';
  const panel = document.createElement('div');
  panel.className = 'panel';
  element.append(panel);
  return { element, panel };
}

function button(label: string): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.className = 'primary';
  return element;
}
