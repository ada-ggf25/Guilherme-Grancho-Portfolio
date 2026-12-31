import { TAU } from "./portrait/grid";

const MAX_PIXEL_RATIO = 2;

/** Matches the canvas to its size on screen, sharp on dense displays. */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
}

export function drawDisc(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
}

/** Reads colors from the CSS variables of the page. */
export function readColors(...names: string[]) {
  const styles = getComputedStyle(document.documentElement);
  return names.map((name) => styles.getPropertyValue(name).trim());
}

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
