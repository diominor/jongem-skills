import type { GameHooks, PointerInput } from './shell.ts';
import { draw } from './draw.ts';
import { createState, step, type TapState } from './logic.ts';

export interface Play {
  hooks: GameHooks;
  state(): TapState;
}

/** Shell adapter. Rules live in logic.ts. Pixels live in draw.ts. */
export function createPlay(): Play {
  let state = createState();
  return {
    hooks: {
      start() {
        state = createState();
      },
      update(_dt: number, input: PointerInput, session) {
        if (state.over) return;
        state = step(state, { pressed: input.pressed }, () => session.random());
        if (state.taps > 0) session.progress(state.score);
        if (state.over) session.end(state.score);
      },
      draw(ctx) {
        draw(ctx, state);
      },
    },
    state: () => state,
  };
}
