import { CELLS, COLUMNS, forCellsAround, randomInt } from "../grid";
import { count, type LawFactory } from "../law";

const COLORS = 4;
const NEIGHBORS = [
  -COLUMNS - 1,
  -COLUMNS,
  -COLUMNS + 1,
  -1,
  1,
  COLUMNS - 1,
  COLUMNS,
  COLUMNS + 1,
];
/** What a dot gains by wearing the color it has in the photo. */
const OWN_COLOR_PAYOFF = 1.6;
/** Dots take turns: one group per frame. */
const GROUPS = 14;

/**
 * A coordination game. Each dot earns one point per neighbor of the same color,
 * and always moves to its best answer.
 */
export const nash: LawFactory = ({ cellColors }) => {
  const choice = Int8Array.from(cellColors, (color) =>
    color < 0 ? -1 : randomInt(COLORS),
  );
  const payoff = new Float32Array(COLORS);
  let quietFrames = 0;
  let settled = false;

  const bestAnswer = (cell: number) => {
    payoff.fill(0);
    const column = cell % COLUMNS;
    for (const offset of NEIGHBORS) {
      const other = cell + offset;
      if (other < 0 || other >= CELLS || choice[other] < 0) continue;
      if (Math.abs((other % COLUMNS) - column) > 1) continue;
      payoff[choice[other]]++;
    }
    payoff[cellColors[cell]] += OWN_COLOR_PAYOFF;
    let best = choice[cell];
    for (let color = 0; color < COLORS; color++) {
      if (payoff[color] > payoff[best]) best = color;
    }
    return best;
  };

  return {
    update({ moved, column, row, tick }) {
      if (moved) {
        forCellsAround(column, row, 9, (cell, i, j) => {
          const near = (i - column) ** 2 + (j - row) ** 2 < 70;
          if (near && choice[cell] >= 0) choice[cell] = randomInt(COLORS);
        });
        settled = false;
        quietFrames = 0;
      }
      if (settled) return false;

      let changed = false;
      for (let cell = tick % GROUPS; cell < CELLS; cell += GROUPS) {
        if (choice[cell] < 0) continue;
        const best = bestAnswer(cell);
        if (best === choice[cell]) continue;
        choice[cell] = best;
        changed = true;
      }
      quietFrames = changed ? 0 : quietFrames + 1;
      settled = quietFrames > 2 * GROUPS;
      return true;
    },
    place({ cell }, target) {
      if (choice[cell] >= 0) target.color = choice[cell];
    },
    describe() {
      let players = 0;
      let tempted = 0;
      for (let cell = 0; cell < CELLS; cell++) {
        if (choice[cell] < 0) continue;
        players++;
        if (bestAnswer(cell) !== choice[cell]) tempted++;
      }
      return [
        `${count(players)} players`,
        tempted
          ? `${count(tempted)} would gain by changing`
          : "nobody gains by changing",
        tempted ? "not yet in equilibrium" : "equilibrium",
      ];
    },
  };
};
