"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Equation } from "@/content/equations";
import type { PortraitEngine } from "@/lib/portrait/engine";
import { EquationList } from "./EquationList";
import { LiveNumbers } from "./LiveNumbers";
import { Portrait } from "./Portrait";
import styles from "./Hero.module.scss";

/** The portrait, the equations that act on it, and the introduction. */
export function Hero({ children }: { children: React.ReactNode }) {
  const [equation, setEquation] = useState<Equation | null>(null);
  const [numbers, setNumbers] = useState<string[]>([]);
  const engine = useRef<PortraitEngine | null>(null);

  const law = equation?.id ?? null;
  useEffect(() => {
    engine.current?.setLaw(law);
  }, [law]);

  const toggle = useCallback((next: Equation) => {
    setNumbers([]);
    setEquation((current) => (current?.id === next.id ? null : next));
  }, []);

  return (
    <div className={styles.hero}>
      <Portrait engineRef={engine} law={law} onNumbers={setNumbers} />
      <aside
        className={styles.equations}
        aria-label="Equations that change the portrait"
      >
        <EquationList active={law} onToggle={toggle} />
        <p className={styles.hint} aria-live="polite">
          {equation
            ? `${equation.name}, ${equation.year}. ${equation.hint}`
            : "Press an equation to see what it does to my picture."}
        </p>
        <LiveNumbers lines={numbers} />
      </aside>
      {children}
    </div>
  );
}
