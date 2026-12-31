"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { getPortrait } from "@/lib/portrait/current";
import { Footer } from "./Footer";
import { Header } from "./Header";
import styles from "./SiteShell.module.scss";

// The game is only downloaded when somebody plays it.
const Game = dynamic(() => import("./Game").then(({ Game }) => Game), {
  ssr: false,
});

/** The frame around every page. The game plays over it. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const playButton = useRef<HTMLButtonElement>(null);

  const play = useCallback(() => setPlaying(true), []);
  const leave = useCallback(() => {
    setPlaying(false);
    getPortrait()?.scatter();
    // The page is inert until React has drawn it again.
    requestAnimationFrame(() =>
      playButton.current?.focus({ preventScroll: true }),
    );
  }, []);

  return (
    <>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <div className={styles.page} inert={playing} data-playing={playing}>
        <Header onPlay={play} playButton={playButton} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </div>
      {playing && <Game onLeave={leave} />}
    </>
  );
}
