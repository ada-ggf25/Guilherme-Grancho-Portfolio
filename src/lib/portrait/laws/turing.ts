import {
  CELLS,
  clamp,
  COLUMNS,
  forCellsAround,
  randomInt,
  ROWS,
} from "../grid";
import { count, fixed, type LawFactory } from "../law";

const STEPS_PER_FRAME = 12;
const FRAMES = 1000;
const FIRST_SEEDS = 10;

// The Gray and Scott model, with values that grow stripes.
const DIFFUSION_U = 0.16;
const DIFFUSION_V = 0.08;
const FEED = 0.037;
const KILL = 0.06;

/** Two chemicals that react and spread, only inside the portrait. */
export const turing: LawFactory = ({ particles, cellColors }) => {
  let u = new Float32Array(CELLS).fill(1);
  let v = new Float32Array(CELLS);
  let nextU = new Float32Array(CELLS);
  let nextV = new Float32Array(CELLS);
  let age = 0;
  let steps = 0;
  const alive = (cell: number) => cellColors[cell] >= 0;

  const seed = (column: number, row: number) =>
    forCellsAround(column, row, 2, (cell) => {
      if (!alive(cell)) return;
      u[cell] = 0.5;
      v[cell] = 0.25 + 0.1 * Math.random();
    });

  const react = () => {
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const c = row * COLUMNS + column;
        if (!alive(c)) {
          nextU[c] = 1;
          nextV[c] = 0;
          continue;
        }
        let spreadU = 0;
        let spreadV = 0;
        const exchange = (other: number) => {
          if (!alive(other)) return;
          spreadU += u[other] - u[c];
          spreadV += v[other] - v[c];
        };
        if (column > 0) exchange(c - 1);
        if (column < COLUMNS - 1) exchange(c + 1);
        if (row > 0) exchange(c - COLUMNS);
        if (row < ROWS - 1) exchange(c + COLUMNS);

        const reaction = u[c] * v[c] * v[c];
        nextU[c] = u[c] + DIFFUSION_U * spreadU - reaction + FEED * (1 - u[c]);
        nextV[c] =
          v[c] + DIFFUSION_V * spreadV + reaction - (FEED + KILL) * v[c];
      }
    }
    [u, nextU] = [nextU, u];
    [v, nextV] = [nextV, v];
  };

  for (let i = 0; i < FIRST_SEEDS; i++) {
    const { cell } = particles[randomInt(particles.length)];
    seed(cell % COLUMNS, Math.floor(cell / COLUMNS));
  }

  return {
    update({ moved, column, row }) {
      if (moved) {
        seed(column, row);
        age = 0;
      }
      if (age++ >= FRAMES) return false;
      for (let step = 0; step < STEPS_PER_FRAME; step++) react();
      steps += STEPS_PER_FRAME;
      return true;
    },
    place({ cell }, target) {
      target.radius = alive(cell)
        ? target.radius * 0.3 + 0.5 * clamp(v[cell] * 4 - 0.25, 0, 1)
        : 0;
    },
    describe() {
      let cells = 0;
      let striped = 0;
      for (let cell = 0; cell < CELLS; cell++) {
        if (!alive(cell)) continue;
        cells++;
        if (v[cell] > 0.15) striped++;
      }
      return [
        `${count(steps)} steps in time`,
        `stripes cover ${fixed((striped / cells) * 100, 0)}% of me`,
      ];
    },
  };
};
