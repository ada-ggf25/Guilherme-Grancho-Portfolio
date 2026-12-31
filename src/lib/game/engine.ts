import {
  drawDisc,
  fitCanvas,
  prefersReducedMotion,
  readColors,
} from "@/lib/canvas";
import { getPortrait } from "@/lib/portrait/current";
import { INVADERS, SHIP, type Sprite } from "./sprites";

export interface GameState {
  score: number;
  lives: number;
  best: number;
  over: boolean;
  /** True until the first shot. */
  waiting: boolean;
}

export type Control = "left" | "right" | "fire";

interface Invader {
  row: number;
  column: number;
  /** Where each dot comes from, when it flies in from the portrait. */
  from: { x: number; y: number; delay: number }[] | null;
}

interface Point {
  x: number;
  y: number;
}

interface Debris extends Point {
  velocityX: number;
  velocityY: number;
  color: string;
  life: number;
}

const ROWS = INVADERS.length;
const POINTS = [40, 30, 20, 10];
const REVIEWER_POINTS = 200;
const REVIEWER_Y = 64;
const COLUMN_GAP = 15;
const ROW_GAP = 11.5;
const LIVES = 3;
const BEST_KEY = "gg-best";

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(best: number) {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // Private browsing can refuse storage. The score still shows.
  }
}

/** Space Invaders, drawn with the dots of the portrait. Lengths use `unit`. */
export class InvadersGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly onChange: (state: GameState) => void;
  private readonly rowColors: string[];
  private readonly ink: string;
  private readonly soft: string;
  private readonly labelFont: string;

  private width = 0;
  private height = 0;
  private unit = 1;
  private columns = 9;

  private state: GameState = {
    score: 0,
    lives: LIVES,
    best: readBest(),
    over: false,
    waiting: true,
  };
  private request = 0;
  private lastTime = 0;
  private paused = false;

  private wave = 1;
  private time = 0;
  /** Seconds before a new wave starts to move. */
  private delay = 0;
  private direction = 1;
  private originX = 0;
  private originY = 0;
  private invaders: Invader[] = [];
  private wall: Point[] = [];
  private shots: Point[] = [];
  private bombs: (Point & { color: string })[] = [];
  private debris: Debris[] = [];
  private reviewer: { x: number; direction: number } | null = null;
  private nextReviewer = 0;

  private shipX = 0;
  private cooldown = 0;
  private shield = 0;
  private aim: number | null = null;
  private touching = false;
  private held = new Set<Control>();

  constructor(canvas: HTMLCanvasElement, onChange: (state: GameState) => void) {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot draw the game.");
    this.canvas = canvas;
    this.context = context;
    this.onChange = onChange;
    const [ink, soft, font, ...rows] = readColors(
      "--ink",
      "--soft",
      "--font-ui",
      "--teal",
      "--coral",
      "--gold",
      "--pink",
    );
    this.ink = ink;
    this.soft = soft;
    this.labelFont = `15px ${font || "sans-serif"}`;
    this.rowColors = rows;
  }

  start() {
    this.measure();
    this.wave = 1;
    this.shipX = this.width / 2;
    this.aim = null;
    this.touching = false;
    this.held.clear();
    this.cooldown = 0;
    this.shield = 0;
    this.debris = [];
    this.paused = false;
    this.newWave(!prefersReducedMotion());
    this.change({ score: 0, lives: LIVES, over: false, waiting: true });
    cancelAnimationFrame(this.request);
    this.lastTime = 0;
    this.request = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.request);
  }

  pause(paused: boolean) {
    if (this.state.over) return;
    this.paused = paused;
    this.held.clear();
    this.touching = false;
  }

  hold(control: Control, down: boolean) {
    if (down) this.held.add(control);
    else this.held.delete(control);
  }

  aimAt(x: number) {
    this.aim = x;
  }

  touch(touching: boolean) {
    if (touching) this.pause(false);
    this.touching = touching;
  }

  /** Starts the wave again when the window changes size. */
  resize() {
    const { width, height } = this;
    const { clientWidth, clientHeight } = this.canvas;
    // Phones change height a little as their toolbars hide.
    if (
      Math.abs(clientWidth - width) <= 1 &&
      Math.abs(clientHeight - height) <= 120
    ) {
      return;
    }
    this.measure();
    this.shipX *= this.width / width;
    this.newWave(false);
  }

  private change(change: Partial<GameState>) {
    this.state = { ...this.state, ...change };
    this.onChange(this.state);
  }

  private measure() {
    Object.assign(this, fitCanvas(this.canvas));
    const small = this.width < 600;
    this.columns = small ? 6 : 9;
    const span = small ? 0.74 * this.width : 0.6 * Math.min(this.width, 1150);
    this.unit = Math.min(span / (this.columns * COLUMN_GAP), this.height / 125);
  }

  private newWave(flyIn: boolean) {
    const { width, height, unit, columns } = this;
    const portrait = flyIn ? getPortrait() : null;
    const fly = Boolean(portrait?.randomPlace());
    this.invaders = [];
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < columns; column++) {
        const from = fly
          ? INVADERS[row].map(() => {
              const [x, y] = portrait?.randomPlace() ?? [0, 0];
              return { x, y, delay: Math.random() * 0.35 };
            })
          : null;
        this.invaders.push({ row, column, from });
      }
    }
    this.originX = (width - (columns - 1) * COLUMN_GAP * unit) / 2;
    this.originY = 62 + 8 * unit + Math.min(4, this.wave - 1) * 4 * unit;
    this.direction = 1;
    this.time = 0;
    this.delay = fly ? 1.5 : 0.6;
    this.shots = [];
    this.bombs = [];
    this.reviewer = null;
    this.nextReviewer = 9;

    this.wall = [];
    const shelters = width < 600 ? 3 : 4;
    for (let shelter = 0; shelter < shelters; shelter++) {
      const center = (width * (shelter + 0.5)) / shelters;
      for (let y = 0; y < 6; y++) {
        for (let x = 0; x < 14; x++) {
          const door = y > 3 && x > 3 && x < 10;
          const corner = y === 0 && (x < 2 || x > 11);
          if (door || corner) continue;
          this.wall.push({
            x: center + (x - 6.5) * unit,
            y: height - 34 * unit + y * unit,
          });
        }
      }
    }
  }

  private place({ row, column }: Invader): Point {
    return {
      x: this.originX + column * COLUMN_GAP * this.unit,
      y: this.originY + row * ROW_GAP * this.unit,
    };
  }

  private burst(x: number, y: number, color: string, sprite: Sprite) {
    const { unit } = this;
    const speed = (offset: number) =>
      (offset + Math.random() * 4 - 2) * unit * 5;
    for (const [a, b] of sprite) {
      this.debris.push({
        x: x + a * unit,
        y: y + b * unit,
        velocityX: speed(a),
        velocityY: speed(b),
        color,
        life: 0.7,
      });
    }
  }

  /** Breaks the wall around a point. Returns true if it hit something. */
  private chip(x: number, y: number, radius: number) {
    const before = this.wall.length;
    this.wall = this.wall.filter(
      (brick) => Math.hypot(brick.x - x, brick.y - y) > radius,
    );
    return this.wall.length < before;
  }

  private finish(lives: number) {
    const { score } = this.state;
    const best = Math.max(score, this.state.best);
    if (best > this.state.best) saveBest(best);
    this.change({ lives, best, over: true });
  }

  private readonly frame = (time: number) => {
    const elapsed = this.lastTime ? (time - this.lastTime) / 1000 : 0;
    this.lastTime = time;
    if (!this.paused) this.update(Math.min(0.034, elapsed));
    this.draw();
    this.request = requestAnimationFrame(this.frame);
  };

  private update(seconds: number) {
    this.time += seconds;
    for (const piece of this.debris) {
      piece.x += piece.velocityX * seconds;
      piece.y += piece.velocityY * seconds;
      piece.life -= seconds;
    }
    this.debris = this.debris.filter(({ life }) => life > 0);
    if (this.state.over) return;

    this.moveShip(seconds);
    for (const shot of this.shots) shot.y -= 130 * this.unit * seconds;
    if (this.time < this.delay) return;

    if (this.moveInvaders(seconds)) return this.finish(0);
    this.dropBombs(seconds);
    this.moveReviewer(seconds);
    this.shots = this.shots.filter((shot) => !this.shotLands(shot));
    this.checkBombs();
    if (!this.invaders.length && !this.state.over) {
      this.wave++;
      this.newWave(false);
    }
  }

  private moveShip(seconds: number) {
    const { unit, width, height, held } = this;
    const reach = 85 * unit * seconds;
    if (held.has("left") || held.has("right")) this.aim = null;
    if (held.has("left")) this.shipX -= reach;
    if (held.has("right")) this.shipX += reach;
    if (this.aim !== null) {
      const distance = this.aim - this.shipX;
      this.shipX += Math.max(-reach * 1.8, Math.min(reach * 1.8, distance));
    }
    this.shipX = Math.max(7 * unit, Math.min(width - 7 * unit, this.shipX));

    this.cooldown -= seconds;
    this.shield -= seconds;
    const firing = held.has("fire") || this.touching;
    if (firing && this.cooldown <= 0 && this.time > this.delay * 0.7) {
      this.shots.push({ x: this.shipX, y: height - 18 * unit });
      this.cooldown = 0.36;
      if (this.state.waiting) this.change({ waiting: false });
    }
  }

  /** Returns true when the invaders reach the ship. */
  private moveInvaders(seconds: number) {
    const { unit, width, height } = this;
    const left = this.invaders.length / (this.columns * ROWS);
    const hurry = 1 + 3.4 * (1 - left) ** 1.6;
    const speed = unit * (6 + this.wave * 2) * hurry;
    this.originX += this.direction * speed * seconds;

    const places = this.invaders.map((invader) => this.place(invader));
    const xs = places.map(({ x }) => x);
    const atRight = this.direction > 0 && Math.max(...xs) > width - 8 * unit;
    const atLeft = this.direction < 0 && Math.min(...xs) < 8 * unit;
    if (atRight || atLeft) {
      this.direction *= -1;
      this.originY += 4.5 * unit;
    }
    for (const { x, y } of places) {
      if (y > height - 38 * unit) this.chip(x, y, 6 * unit);
      if (y > height - 20 * unit) return true;
    }
    return false;
  }

  private dropBombs(seconds: number) {
    const { unit, invaders, wave } = this;
    const chance = seconds * (0.55 + 0.22 * wave);
    if (Math.random() < chance && invaders.length) {
      const { column } = invaders[Math.floor(Math.random() * invaders.length)];
      const lowest = invaders.findLast((other) => other.column === column);
      if (lowest) {
        const { x, y } = this.place(lowest);
        const color = this.rowColors[lowest.row];
        this.bombs.push({ x, y: y + 5 * unit, color });
      }
    }
    for (const bomb of this.bombs) bomb.y += (36 + 4 * wave) * unit * seconds;
  }

  private moveReviewer(seconds: number) {
    const { unit, width } = this;
    this.nextReviewer -= seconds;
    if (this.nextReviewer < 0 && !this.reviewer) {
      const direction = Math.random() < 0.5 ? 1 : -1;
      const x = direction > 0 ? -12 * unit : width + 12 * unit;
      this.reviewer = { x, direction };
      this.nextReviewer = 16;
    }
    if (!this.reviewer) return;
    this.reviewer.x += this.reviewer.direction * 24 * unit * seconds;
    const { x } = this.reviewer;
    if (x < -14 * unit || x > width + 14 * unit) this.reviewer = null;
  }

  private shotLands({ x, y }: Point) {
    const { unit, reviewer } = this;
    if (y < 50 || this.chip(x, y, 1.3 * unit)) return true;
    if (
      reviewer &&
      Math.abs(x - reviewer.x) < 7 * unit &&
      y < REVIEWER_Y + 5 * unit
    ) {
      this.burst(reviewer.x, REVIEWER_Y, this.rowColors[1], SHIP);
      this.reviewer = null;
      this.change({ score: this.state.score + REVIEWER_POINTS });
      return true;
    }
    const index = this.invaders.findIndex((invader) => {
      const place = this.place(invader);
      return (
        Math.abs(place.x - x) < 6 * unit && Math.abs(place.y - y) < 4.5 * unit
      );
    });
    if (index < 0) return false;
    const [invader] = this.invaders.splice(index, 1);
    const place = this.place(invader);
    const { row } = invader;
    this.burst(place.x, place.y, this.rowColors[row], INVADERS[row]);
    this.change({ score: this.state.score + POINTS[row] });
    return true;
  }

  private checkBombs() {
    const { unit, height, shipX } = this;
    const shipY = height - 14 * unit;
    let hit = false;
    this.bombs = this.bombs.filter(({ x, y }) => {
      if (this.chip(x, y, 1.6 * unit)) return false;
      if (
        this.shield <= 0 &&
        Math.abs(x - shipX) < 5.5 * unit &&
        Math.abs(y - shipY) < 3.5 * unit
      ) {
        hit = true;
        return false;
      }
      return y < height;
    });
    if (!hit) return;
    this.burst(shipX, shipY, this.ink, SHIP);
    this.shield = 2;
    this.bombs = [];
    const lives = this.state.lives - 1;
    if (lives < 1) this.finish(0);
    else this.change({ lives });
  }

  private dot(x: number, y: number, radius = 0.44) {
    drawDisc(this.context, x, y, this.unit * radius);
  }

  private draw() {
    const { context, unit, width, height, ink } = this;
    context.clearRect(0, 0, width, height);
    context.globalAlpha = 1;
    context.fillStyle = this.soft;
    for (const { x, y } of this.wall) this.dot(x, y);
    this.drawInvaders();
    this.drawReviewer();

    context.fillStyle = ink;
    const blink = this.shield <= 0 || Math.floor(this.shield * 8) % 2;
    if (!this.state.over && blink) {
      for (const [a, b] of SHIP) {
        this.dot(this.shipX + a * unit, height - 14 * unit + b * unit);
      }
    }
    for (const { x, y } of this.shots) {
      for (let i = 0; i < 3; i++) this.dot(x, y + i * unit);
    }
    for (const { x, y, color } of this.bombs) {
      context.fillStyle = color;
      this.dot(x, y, 0.75);
      this.dot(x, y - 1.4 * unit, 0.5);
      this.dot(x, y - 2.5 * unit, 0.3);
    }
    for (const { x, y, color, life } of this.debris) {
      context.globalAlpha = Math.min(1, life * 1.6);
      context.fillStyle = color;
      this.dot(x, y);
    }
    context.globalAlpha = 1;
  }

  private drawInvaders() {
    const { context, unit, time } = this;
    const flip = Math.floor(time * 2) % 2 ? -1 : 1;
    for (const invader of this.invaders) {
      const { x, y } = this.place(invader);
      const { row, from } = invader;
      context.fillStyle = this.rowColors[row];
      INVADERS[row].forEach(([a, b], index) => {
        let dotX = x + a * flip * unit;
        let dotY = y + b * unit;
        const start = time < 1.4 ? from?.[index] : undefined;
        if (start) {
          const share = Math.max(0, Math.min(1, (time - start.delay) / 0.95));
          const eased = share * share * (3 - 2 * share);
          dotX = start.x + (dotX - start.x) * eased;
          dotY = start.y + (dotY - start.y) * eased;
        }
        this.dot(dotX, dotY);
      });
    }
  }

  private drawReviewer() {
    const { context, reviewer, unit } = this;
    if (!reviewer) return;
    context.fillStyle = this.rowColors[1];
    for (const [a, b] of SHIP) {
      this.dot(reviewer.x + a * unit, REVIEWER_Y - b * unit);
    }
    context.fillStyle = this.ink;
    context.font = this.labelFont;
    context.textAlign = "center";
    context.fillText("Reviewer 2", reviewer.x, REVIEWER_Y + 3 * unit + 18);
  }
}
