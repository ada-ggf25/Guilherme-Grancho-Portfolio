import { CELLS, COLUMNS, ROWS } from "../grid";
import { fixed, nearestParticle, type LawFactory } from "../law";
import type { Particle } from "../particles";

const DISCOUNT = 0.95;
const SWEEPS_PER_FRAME = 2;

/** Value iteration on a grid. The reward is the dot under the pointer. */
export const bellman: LawFactory = ({ particles, cellColors }) => {
  let value = new Float32Array(CELLS);
  let next = new Float32Array(CELLS);
  let goal: Particle | null = null;

  const sweep = (reward: number) => {
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const c = row * COLUMNS + column;
        if (cellColors[c] < 0) next[c] = 0;
        else if (c === reward) next[c] = 1;
        else {
          next[c] =
            DISCOUNT *
            Math.max(
              column > 0 ? value[c - 1] : 0,
              column < COLUMNS - 1 ? value[c + 1] : 0,
              row > 0 ? value[c - COLUMNS] : 0,
              row < ROWS - 1 ? value[c + COLUMNS] : 0,
            );
        }
      }
    }
    [value, next] = [next, value];
  };

  return {
    update(frame) {
      goal = frame.strength > 0.004 ? nearestParticle(particles, frame) : null;
      if (!goal) return false;
      const reward = frame.inside ? goal.cell : -1;
      for (let i = 0; i < SWEEPS_PER_FRAME; i++) sweep(reward);
      return false;
    },
    place({ cell }, target, { strength }) {
      const glow = 0.14 + 1.3 * value[cell] ** 0.8;
      target.radius *= 1 + (glow - 1) * strength;
    },
    describe() {
      if (!goal) return [];
      let cells = 0;
      let total = 0;
      for (let cell = 0; cell < CELLS; cell++) {
        if (cellColors[cell] < 0) continue;
        cells++;
        total += value[cell];
      }
      return [
        `*γ* = ${DISCOUNT}, *r* = 1`,
        `average *V*(*s*) = ${fixed(total / cells, 3)}`,
      ];
    },
  };
};
