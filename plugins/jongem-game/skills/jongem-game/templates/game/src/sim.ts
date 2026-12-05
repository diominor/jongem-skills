import type { SimPolicy, SimWorld } from './sim-types.ts';
import { createState, step } from './logic.ts';

const TAP = 3;

export function createWorld(random: () => number): SimWorld {
  let state = createState();
  return {
    state: () => state,
    step(input) {
      state = step(state, { pressed: (input & 2) !== 0 && (input & 1) !== 0 }, random);
      return { score: state.score, over: state.over };
    },
  };
}

export function createPolicies(random: () => number): SimPolicy[] {
  return [
    {
      name: 'skilled',
      act(_state, index) {
        return index < 3 ? TAP : 0;
      },
    },
    {
      name: 'greedy',
      act(_state, index) {
        return index < 3 ? TAP : 0;
      },
    },
    {
      name: 'random',
      act() {
        return random() < 0.35 ? TAP : 0;
      },
    },
  ];
}
