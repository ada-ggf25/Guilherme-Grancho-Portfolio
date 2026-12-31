import { clamp, COLUMNS, ROWS, TAU } from "./grid";

export interface Particle {
  id: number;
  cell: number;
  /** Place in the portrait, from 0 to 1. */
  homeX: number;
  homeY: number;
  /** Brightness of the photo here, from 0 to 1. */
  light: number;
  /** 1 inside the face, falling to 0 at the rim. */
  edge: number;
  /** Index into the palette. */
  color: number;
  /** Radius at rest, in cells. */
  size: number;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  radius: number;
}

/** The largest radius a particle takes, in cells. */
export const MAX_SIZE = 0.6;

/** Particles past this edge value belong to the face, not to its loose rim. */
const FACE_EDGE = 0.12;
export const inFace = (particle: Particle) => particle.edge > FACE_EDGE;

/** Reads the photo and places one particle per cell. */
export function readParticles(photo: HTMLImageElement): Particle[] {
  const canvas = document.createElement("canvas");
  canvas.width = COLUMNS;
  canvas.height = ROWS;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];
  context.drawImage(photo, 0, 0, COLUMNS, ROWS);
  const { data } = context.getImageData(0, 0, COLUMNS, ROWS);

  const particles: Particle[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const cell = row * COLUMNS + column;
      const [red, green, blue] = data.subarray(4 * cell, 4 * cell + 3);
      const u = (column + 0.5) / COLUMNS;
      const v = (row + 0.5) / ROWS;

      const gray = (red * 0.35 + green * 0.5 + blue * 0.15) / 255;
      const light = clamp((gray - 0.08) / 0.78, 0, 1);
      const fromCenter = Math.hypot((u - 0.48) / 0.47, (v - 0.47) / 0.5);
      const edge = clamp(3.2 * (1 - fromCenter), 0, 1);

      // The rim is scattered, so the portrait has no hard outline.
      const angle = Math.random() * TAU;
      const loose = edge < 0.6 ? (1 - edge / 0.6) ** 2 * 0.09 : 0;
      const far = (0.3 + Math.random() * 0.7) * 0.5;

      const slant = u * 0.45 + v * 0.55;
      const tone = clamp(light * 1.5 + slant * 1.9 - 0.35, 0, 2.999);
      const glow = light * edge;

      particles.push({
        id: 0,
        cell,
        homeX: u + Math.cos(angle) * loose,
        homeY: v + Math.sin(angle) * loose,
        light,
        edge,
        color: Math.min(3, Math.floor(tone + Math.random())),
        size: glow < 0.05 ? 0 : Math.sqrt(glow) * MAX_SIZE,
        x: 0.5 + Math.cos(angle) * far,
        y: 0.5 + Math.sin(angle) * far,
        velocityX: 0,
        velocityY: 0,
        radius: 0,
      });
    }
  }

  // Sorted by color, so drawing changes the fill as rarely as possible.
  particles.sort((a, b) => a.color - b.color);
  particles.forEach((particle, id) => {
    particle.id = id;
  });
  return particles;
}
