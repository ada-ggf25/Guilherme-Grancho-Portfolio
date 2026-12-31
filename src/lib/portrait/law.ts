import { CELLS } from "./grid";
import type { Particle } from "./particles";

export type LawId =
  | "bayes"
  | "navierStokes"
  | "gradientDescent"
  | "boltzmann"
  | "einstein"
  | "shannon"
  | "nash"
  | "vonNeumann"
  | "turing"
  | "bellman"
  | "attention"
  | "diffusion";

/** What a law starts from when its equation is pressed. */
export interface Scene {
  particles: readonly Particle[];
  /** The palette index of every cell, or -1 where the portrait is empty. */
  cellColors: Int8Array;
  /** True when the visitor asked for less motion. */
  calm: boolean;
}

/** One moment of the animation. Lengths are in pixels. */
export interface Frame {
  tick: number;
  width: number;
  height: number;
  pointerX: number;
  pointerY: number;
  /** The pointer in cells. */
  column: number;
  row: number;
  /** How far right the pointer is, from 0 to 1. */
  progress: number;
  inside: boolean;
  /** The pointer moved since the last frame, over the portrait. */
  moved: boolean;
  /** Rises to 1 while the pointer is inside and falls to 0 when it leaves. */
  strength: number;
  previousStrength: number;
}

/** Where and how a particle should be drawn. A law changes it in place. */
export interface Target {
  x: number;
  y: number;
  radius: number;
  color: number;
}

export interface Law {
  /** Share of the way to its target that a particle covers per frame. */
  ease?: number;
  /** Advances the simulation. Returns true while it is still moving. */
  update?(frame: Frame): boolean;
  place(particle: Particle, target: Target, frame: Frame): void;
  /** The live numbers. *x* is set in italics and ~x~ as a subscript. */
  describe(frame: Frame): string[];
}

export type LawFactory = (scene: Scene) => Law;

export function cellColorsOf(particles: readonly Particle[]): Int8Array {
  const colors = new Int8Array(CELLS).fill(-1);
  for (const particle of particles) {
    if (particle.size > 0.02) colors[particle.cell] = particle.color;
  }
  return colors;
}

/** The particle with visible light closest to the pointer. */
export function nearestParticle(
  particles: readonly Particle[],
  frame: Frame,
): Particle | null {
  let nearest: Particle | null = null;
  let shortest = Infinity;
  for (const particle of particles) {
    if (particle.size <= 0.1) continue;
    const distance =
      (particle.homeX * frame.width - frame.pointerX) ** 2 +
      (particle.homeY * frame.height - frame.pointerY) ** 2;
    if (distance < shortest) {
      shortest = distance;
      nearest = particle;
    }
  }
  return nearest;
}

export const isNearPointer = (x: number, y: number, frame: Frame, r: number) =>
  (x - frame.pointerX) ** 2 + (y - frame.pointerY) ** 2 < r ** 2;

export const fixed = (value: number, digits = 2) =>
  value.toFixed(digits).replace("-", "−");

export const count = (value: number) =>
  Math.round(value).toLocaleString("en-US");
