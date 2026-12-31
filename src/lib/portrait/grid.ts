/** The portrait is a grid of cells, one particle per cell. */
export const COLUMNS = 74;
export const ROWS = 89;
export const CELLS = COLUMNS * ROWS;
export const TAU = Math.PI * 2;

export const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

export const randomInt = (limit: number) => Math.floor(Math.random() * limit);

/** One draw from the standard normal distribution. */
export const gaussian = () =>
  Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random());

/** Calls `visit` for every cell of a square around a point, kept off the border. */
export function forCellsAround(
  column: number,
  row: number,
  reach: number,
  visit: (cell: number, column: number, row: number) => void,
) {
  const lastRow = Math.min(ROWS - 1, row + reach + 1);
  const lastColumn = Math.min(COLUMNS - 1, column + reach + 1);
  for (let j = Math.max(1, Math.trunc(row - reach)); j < lastRow; j++) {
    for (let i = Math.max(1, Math.trunc(column - reach)); i < lastColumn; i++) {
      visit(j * COLUMNS + i, i, j);
    }
  }
}
