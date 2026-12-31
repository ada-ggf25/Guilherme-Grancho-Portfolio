export type Sprite = readonly (readonly [x: number, y: number])[];

/** Turns a drawing into the places of its dots, measured from its center. */
function parse(rows: string[]): Sprite {
  const centerX = (rows[0].length - 1) / 2;
  const centerY = (rows.length - 1) / 2;
  return rows.flatMap((row, y) =>
    [...row].flatMap((mark, x) =>
      mark === "#" ? [[x - centerX, y - centerY] as const] : [],
    ),
  );
}

/** One per row, from the top. */
export const INVADERS: Sprite[] = [
  [
    "#....#....#",
    ".#...#...#.",
    "..#.###.#..",
    "...#####...",
    "..##.#.##..",
    "...#####...",
    "....##.....",
    "..##..#....",
  ],
  [
    ".....#.....",
    ".....#.....",
    "..#.###.#..",
    "...#.#.#...",
    "###########",
    "...#####...",
    "..#.###..#.",
    ".#...#.....",
  ],
  [
    "...#####...",
    "..#######..",
    ".##.###.##.",
    ".#########.",
    ".#########.",
    "..#######..",
    ".#...#..#..",
    "#...#....#.",
  ],
  [
    "...#####...",
    ".#########.",
    "###########",
    "##..###..##",
    "###########",
    ".#.##.##.#.",
    "#..#..#..#.",
    ".#..#..#..#",
  ],
].map(parse);

export const SHIP = parse([
  ".....#.....",
  "....###....",
  "....###....",
  ".#########.",
  "###########",
  "###########",
]);
