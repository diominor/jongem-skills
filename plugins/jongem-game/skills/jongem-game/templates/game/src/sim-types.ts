/** Shapes the headless balance script expects from `sim.ts`. Types only, no runtime code. */

/** One headless step. `score` is the board value so far. `over` ends the run. */
export interface SimStep {
  score: number;
  over: boolean;
}

export interface SimWorld {
  state(): unknown;
  /** Input bits: 1 held, 2 pressed, 4 released. */
  step(input: number): SimStep;
}

export interface SimPolicy {
  name: string;
  act(state: unknown, step: number): number;
}
