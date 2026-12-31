"use client";

import { useEffect, useRef, useState } from "react";
import { type Control, type GameState, InvadersGame } from "@/lib/game/engine";
import styles from "./Game.module.scss";

const STORY =
  "Space Invaders was my first real coding project! I hope you enjoy this (improved) version of it.";

const CONTROLS: Record<string, Control | undefined> = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "fire",
  " ": "fire",
};

/** Space Invaders over the page. It starts when mounted. */
export function Game({ onLeave }: { onLeave: () => void }) {
  const [state, setState] = useState<GameState | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const game = useRef<InvadersGame | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    // Not a modal: the page stays visible behind it, and is inert.
    dialog.current?.show();
    const engine = new InvadersGame(canvas.current, setState);
    game.current = engine;
    engine.start();
    canvas.current.focus();

    const pause = () => engine.pause(true);
    const resume = () => engine.pause(false);
    const followTab = () => engine.pause(document.hidden);
    const resize = () => engine.resize();
    window.addEventListener("blur", pause);
    window.addEventListener("focus", resume);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", followTab);
    return () => {
      engine.destroy();
      window.removeEventListener("blur", pause);
      window.removeEventListener("focus", resume);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", followTab);
    };
  }, []);

  const over = state?.over ?? false;
  useEffect(() => {
    if (!over) return;
    // Late enough that a held fire key does not press the button.
    const timer = setTimeout(() => again.current?.focus(), 800);
    return () => clearTimeout(timer);
  }, [over]);

  const restart = () => {
    game.current?.start();
    canvas.current?.focus();
  };

  const onKey = (event: React.KeyboardEvent, down: boolean) => {
    if (event.key === "Escape" && down) return onLeave();
    const control = CONTROLS[event.key];
    if (!control) return;
    if (down) {
      // Space on a button should press it, not fire.
      if ((event.target as Element).closest("button")) return;
      event.preventDefault();
    }
    game.current?.hold(control, down);
  };

  const { score = 0, lives = 3, best = 0, waiting = true } = state ?? {};
  const isBest = score > 0 && score === best;

  return (
    <dialog
      ref={dialog}
      className={styles.game}
      aria-label="Space Invaders game"
      onKeyDown={(event) => onKey(event, true)}
      onKeyUp={(event) => onKey(event, false)}
    >
      <div className={styles.bar}>
        <span>
          Score <b>{score}</b>
        </span>
        <span>
          Lives <b>{lives}</b>
        </span>
        <span>
          Best <b>{best}</b>
        </span>
        <span className={styles.story}>{STORY}</span>
        <button type="button" onClick={onLeave}>
          Close <span className={styles.key}>[Escape]</span>
        </button>
      </div>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Game area. Left and right arrows move, space fires, Escape closes."
        onPointerMove={(event) => game.current?.aimAt(event.clientX)}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          game.current?.aimAt(event.clientX);
          game.current?.touch(true);
        }}
        onPointerUp={() => game.current?.touch(false)}
        onPointerCancel={() => game.current?.touch(false)}
      />
      {waiting && !over && (
        <p className={styles.help}>
          <span className={styles.storyHelp}>{STORY}</span>
          <span className={styles.keyboard}>
            Move with the arrow keys and fire with space, or drag and hold.
          </span>
          <span className={styles.touch}>
            Drag to move the ship. It fires while you hold.
          </span>
        </p>
      )}
      {over && (
        <div className={styles.end} role="status">
          <h2>Game over</h2>
          <p>
            {score} points{isBest && ", your best so far"}
          </p>
          <div>
            <button ref={again} type="button" onClick={restart}>
              Play again
            </button>
            <button type="button" onClick={onLeave}>
              Back to the site
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
