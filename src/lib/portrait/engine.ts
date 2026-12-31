import {
  drawDisc,
  fitCanvas,
  prefersReducedMotion,
  readColors,
} from "@/lib/canvas";
import { clamp, COLUMNS, ROWS, TAU } from "./grid";
import {
  cellColorsOf,
  type Frame,
  type Law,
  type LawId,
  type Target,
} from "./law";
import { laws } from "./laws";
import { type Particle, readParticles } from "./particles";

/** Skips frames on fast displays, so the motion has the same speed everywhere. */
const MIN_FRAME_TIME = 12;
const DEFAULT_EASE = 0.25;
const FRAMES_PER_READING = 5;

interface EngineOptions {
  canvas: HTMLCanvasElement;
  photo: HTMLImageElement;
  onNumbers: (lines: string[]) => void;
}

/**
 * Draws the photo as particles. At rest they return home and step aside for the
 * pointer. With a law active, the law decides where they go.
 */
export class PortraitEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D | null;
  private readonly onNumbers: EngineOptions["onNumbers"];
  private readonly calm = prefersReducedMotion();
  private readonly palette = readColors(
    "--teal",
    "--coral",
    "--pink",
    "--gold",
  );
  private readonly particles: Particle[];

  /** The colors a law gave to the particles, or null for their own. */
  private colors: Uint8Array | null = null;

  private width = 0;
  private height = 0;
  private request = 0;
  private lastTime = 0;

  private law: Law | null = null;
  private pointer = { x: 0, y: 0, inside: false, moved: false };
  private strength = 0;
  private tick = 0;

  constructor({ canvas, photo, onNumbers }: EngineOptions) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.onNumbers = onNumbers;
    this.particles = readParticles(photo);
    this.resize();
  }

  destroy() {
    cancelAnimationFrame(this.request);
    this.request = -1;
  }

  resize() {
    Object.assign(this, fitCanvas(this.canvas));
    this.wake();
  }

  setLaw(id: LawId | null) {
    this.strength = 0;
    this.tick = 0;
    this.pointer.moved = false;
    this.law = id
      ? laws[id]({
          particles: this.particles,
          cellColors: cellColorsOf(this.particles),
          calm: this.calm,
        })
      : null;
    this.wake();
  }

  /** Moves the pointer to a place on the screen. */
  movePointer(clientX: number, clientY: number) {
    const { left, top } = this.canvas.getBoundingClientRect();
    this.pointer = {
      x: clientX - left,
      y: clientY - top,
      inside: true,
      moved: true,
    };
    this.wake();
  }

  releasePointer() {
    this.pointer.inside = false;
    this.wake();
  }

  /** Throws the particles around, so that they gather again. */
  scatter() {
    for (const particle of this.particles) {
      const angle = Math.random() * TAU;
      particle.x = 0.5 + Math.cos(angle) * 0.5;
      particle.y = 0.5 + Math.sin(angle) * 0.5;
    }
    this.wake();
  }

  /** A random particle's place on the screen, or null when out of view. */
  randomPlace(): [number, number] | null {
    const { left, top, width, height, bottom } =
      this.canvas.getBoundingClientRect();
    if (!width || bottom <= 0 || !this.particles.length) return null;
    const index = Math.floor(Math.random() * this.particles.length);
    const { homeX, homeY } = this.particles[index];
    return [left + homeX * width, top + homeY * height];
  }

  private wake() {
    if (this.request === 0) this.request = requestAnimationFrame(this.step);
  }

  private readonly step = (time: number) => {
    this.request = 0;
    if (time - this.lastTime < MIN_FRAME_TIME) return this.wake();
    this.lastTime = time;
    if (!this.context || !this.width) return;

    this.context.clearRect(0, 0, this.width, this.height);
    const moving = this.law ? this.obey(this.law) : this.rest();
    this.draw(this.context);
    if (moving) this.wake();
  };

  private rest() {
    const { width, height, pointer } = this;
    const reach = width * 0.13;
    let moving = false;
    for (const particle of this.particles) {
      const { homeX, homeY, size } = particle;
      if (this.calm) {
        particle.x = homeX;
        particle.y = homeY;
        particle.radius = size;
        continue;
      }
      let pullX = (homeX - particle.x) * 0.035;
      let pullY = (homeY - particle.y) * 0.035;
      if (pointer.inside) {
        const x = particle.x * width - pointer.x;
        const y = particle.y * height - pointer.y;
        const distance = Math.hypot(x, y);
        if (distance < reach) {
          const push = (1 - distance / reach) * 0.0016;
          pullX += (x / (distance || 1)) * push;
          pullY += (y / (distance || 1)) * push;
        }
      }
      particle.velocityX = (particle.velocityX + pullX) * 0.83;
      particle.velocityY = (particle.velocityY + pullY) * 0.83;
      particle.x += particle.velocityX;
      particle.y += particle.velocityY;
      particle.radius += (size - particle.radius) * 0.08;
      const speed = Math.abs(particle.velocityX) + Math.abs(particle.velocityY);
      if (speed > 2e-5 || Math.abs(size - particle.radius) > 0.004) {
        moving = true;
      }
    }
    this.colors = null;
    return moving;
  }

  private obey(law: Law) {
    const frame = this.nextFrame();
    const { width, height, strength, inside } = frame;
    let moving = strength > 0.004 && (inside || strength > 0.01);
    if (law.update?.(frame)) moving = true;

    const ease = law.ease ?? DEFAULT_EASE;
    const target: Target = { x: 0, y: 0, radius: 0, color: 0 };
    const colors = (this.colors ??= new Uint8Array(this.particles.length));
    for (const particle of this.particles) {
      target.x = particle.homeX * width;
      target.y = particle.homeY * height;
      target.radius = particle.size;
      target.color = particle.color;
      law.place(particle, target, frame);

      const stepX = target.x / width - particle.x;
      const stepY = target.y / height - particle.y;
      const grow = target.radius - particle.radius;
      if (Math.abs(stepX) + Math.abs(stepY) > 4e-4 || Math.abs(grow) > 0.004) {
        moving = true;
      }
      particle.x += stepX * ease;
      particle.y += stepY * ease;
      particle.radius += grow * 0.2;
      particle.velocityX = 0;
      particle.velocityY = 0;
      colors[particle.id] = target.color;
    }
    if (this.tick % FRAMES_PER_READING === 1 || !moving) {
      this.onNumbers(law.describe(frame));
    }
    return moving;
  }

  private nextFrame(): Frame {
    const { width, height, pointer } = this;
    const previousStrength = this.strength;
    this.strength += ((pointer.inside ? 1 : 0) - this.strength) * 0.12;
    this.tick++;
    const moved = pointer.inside && pointer.moved;
    pointer.moved = false;
    return {
      tick: this.tick,
      width,
      height,
      pointerX: pointer.x,
      pointerY: pointer.y,
      column: (pointer.x / width) * COLUMNS,
      row: (pointer.y / height) * ROWS,
      progress: clamp(pointer.x / width, 0, 1),
      inside: pointer.inside,
      moved,
      strength: this.strength,
      previousStrength,
    };
  }

  private draw(context: CanvasRenderingContext2D) {
    const { width, height, colors, palette } = this;
    const cellSize = width / COLUMNS;
    let current = -1;
    for (const { id, color, x, y, radius } of this.particles) {
      if (radius <= 0.02) continue;
      const next = colors ? colors[id] : color;
      if (next !== current) {
        current = next;
        context.fillStyle = palette[current];
      }
      drawDisc(context, x * width, y * height, radius * cellSize);
    }
  }
}
