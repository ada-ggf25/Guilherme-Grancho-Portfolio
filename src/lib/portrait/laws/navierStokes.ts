import { clamp, CELLS, COLUMNS, forCellsAround, ROWS } from "../grid";
import { count, type LawFactory } from "../law";

const VISCOSITY = 0.06;
const PRESSURE_STEPS = 24;
/** Fastest push of the pointer, in cells per frame. */
const MAX_PUSH = 2.4;

/** Reads a field between cells. */
function sample(field: Float32Array, x: number, y: number) {
  const column = clamp(x, 0, COLUMNS - 1.001);
  const row = clamp(y, 0, ROWS - 1.001);
  const i = Math.floor(column);
  const j = Math.floor(row);
  const s = column - i;
  const t = row - j;
  const c = j * COLUMNS + i;
  const top = field[c] * (1 - s) + field[c + 1] * s;
  const bottom = field[c + COLUMNS] * (1 - s) + field[c + COLUMNS + 1] * s;
  return top * (1 - t) + bottom * t;
}

function forInnerCells(visit: (c: number, i: number, j: number) => void) {
  for (let j = 1; j < ROWS - 1; j++) {
    for (let i = 1; i < COLUMNS - 1; i++) visit(j * COLUMNS + i, i, j);
  }
}

/** A small fluid that cannot be squeezed. The pointer pushes it. */
class Fluid {
  private readonly u = new Float32Array(CELLS);
  private readonly v = new Float32Array(CELLS);
  private readonly nextU = new Float32Array(CELLS);
  private readonly nextV = new Float32Array(CELLS);
  private readonly pressure = new Float32Array(CELLS);
  private readonly divergence = new Float32Array(CELLS);

  push(column: number, row: number, pushU: number, pushV: number) {
    forCellsAround(column, row, 14, (c, i, j) => {
      const distance = (i - column) ** 2 + (j - row) ** 2;
      const share = Math.exp(-distance / 22) * 0.32;
      this.u[c] += (pushU - this.u[c]) * share;
      this.v[c] += (pushV - this.v[c]) * share;
    });
  }

  slow(factor: number) {
    for (let c = 0; c < CELLS; c++) {
      this.u[c] *= factor;
      this.v[c] *= factor;
    }
  }

  step() {
    this.diffuse();
    this.project();
    this.advect();
  }

  velocityAt(x: number, y: number): [number, number] {
    return [sample(this.u, x, y), sample(this.v, x, y)];
  }

  topSpeed() {
    let top = 0;
    for (let c = 0; c < CELLS; c++) {
      top = Math.max(top, this.u[c] ** 2 + this.v[c] ** 2);
    }
    return Math.sqrt(top);
  }

  private diffuse() {
    const spread = (from: Float32Array, to: Float32Array) =>
      forInnerCells((c) => {
        const around =
          from[c - 1] + from[c + 1] + from[c - COLUMNS] + from[c + COLUMNS];
        to[c] = from[c] + VISCOSITY * (around - 4 * from[c]);
      });
    spread(this.u, this.nextU);
    spread(this.v, this.nextV);
  }

  /** Finds the pressure that leaves no divergence, and applies it. */
  private project() {
    const { pressure, divergence, nextU, nextV } = this;
    forInnerCells((c) => {
      divergence[c] =
        (nextU[c + 1] -
          nextU[c - 1] +
          nextV[c + COLUMNS] -
          nextV[c - COLUMNS]) /
        2;
    });
    for (let step = 0; step < PRESSURE_STEPS; step++) {
      forInnerCells((c) => {
        pressure[c] =
          (pressure[c - 1] +
            pressure[c + 1] +
            pressure[c - COLUMNS] +
            pressure[c + COLUMNS] -
            divergence[c]) /
          4;
      });
      this.closeWalls();
    }
    forInnerCells((c) => {
      nextU[c] -= (pressure[c + 1] - pressure[c - 1]) / 2;
      nextV[c] -= (pressure[c + COLUMNS] - pressure[c - COLUMNS]) / 2;
    });
  }

  private closeWalls() {
    const { pressure } = this;
    const lastRow = (ROWS - 1) * COLUMNS;
    for (let i = 0; i < COLUMNS; i++) {
      pressure[i] = pressure[i + COLUMNS];
      pressure[lastRow + i] = pressure[lastRow - COLUMNS + i];
    }
    for (let j = 0; j < ROWS; j++) {
      const first = j * COLUMNS;
      pressure[first] = pressure[first + 1];
      pressure[first + COLUMNS - 1] = pressure[first + COLUMNS - 2];
    }
  }

  /** The flow carries itself. */
  private advect() {
    forInnerCells((c, i, j) => {
      const x = i - this.nextU[c];
      const y = j - this.nextV[c];
      this.u[c] = sample(this.nextU, x, y);
      this.v[c] = sample(this.nextV, x, y);
    });
  }
}

/** The dots float on the fluid and drift home when it calms down. */
export const navierStokes: LawFactory = ({ particles }) => {
  const fluid = new Fluid();
  const x = Float32Array.from(particles, (p) => p.homeX * COLUMNS);
  const y = Float32Array.from(particles, (p) => p.homeY * ROWS);
  let last: { column: number; row: number } | null = null;

  return {
    ease: 0.7,
    update({ inside, column, row }) {
      if (inside) {
        if (last) {
          const pushU = column - last.column;
          const pushV = row - last.row;
          const length = Math.hypot(pushU, pushV) || 1;
          const limit = Math.min(1, MAX_PUSH / length);
          if (pushU || pushV) {
            fluid.push(column, row, pushU * limit, pushV * limit);
          }
        }
        last = { column, row };
      } else {
        // Not part of the equation: it brings the face back sooner.
        last = null;
        fluid.slow(0.93);
      }
      fluid.step();

      const speed = fluid.topSpeed();
      const pull = inside ? (speed < 0.12 ? 0.012 : 0.0025) : 0.09;
      for (const { id, homeX, homeY } of particles) {
        const [u, v] = fluid.velocityAt(x[id] - 0.5, y[id] - 0.5);
        x[id] += u;
        y[id] += v;
        x[id] += (homeX * COLUMNS - x[id]) * pull;
        y[id] += (homeY * ROWS - y[id]) * pull;
      }
      return speed > 0.004;
    },
    place({ id }, target, { width, height }) {
      target.x = (x[id] / COLUMNS) * width;
      target.y = (y[id] / ROWS) * height;
    },
    describe({ width }) {
      const speed = fluid.topSpeed();
      return [
        `*ν* = ${VISCOSITY}`,
        `fastest *u* = ${count(((speed * width) / COLUMNS) * 60)} px per second`,
        `Reynolds number ${count((speed * COLUMNS) / VISCOSITY)}`,
      ];
    },
  };
};
