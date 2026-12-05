import { tuning } from './tuning.ts';

export interface TapInput {
  pressed: boolean;
}

export interface TapState {
  taps: number;
  score: number;
  over: boolean;
}

export function createState(): TapState {
  return { taps: 0, score: 0, over: false };
}

/** One step. `random` is the only source of chance. This starter does not use it. */
export function step(state: TapState, input: TapInput, _random: () => number): TapState {
  if (state.over || !input.pressed) return state;
  const taps = state.taps + 1;
  const score = taps * tuning.points;
  return { taps, score, over: taps >= tuning.goal };
}
