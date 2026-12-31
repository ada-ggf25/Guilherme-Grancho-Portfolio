"use client";

import Image from "next/image";
import { type RefObject, useEffect, useRef, useState } from "react";
import { setPortrait } from "@/lib/portrait/current";
import { PortraitEngine } from "@/lib/portrait/engine";
import type { LawId } from "@/lib/portrait/law";
import styles from "./Portrait.module.scss";

interface PortraitProps {
  engineRef: RefObject<PortraitEngine | null>;
  law: LawId | null;
  onNumbers: (lines: string[]) => void;
}

/** My photo as particles. Pressing it shows the photo, unless a law is active. */
export function Portrait({ engineRef, law, onNumbers }: PortraitProps) {
  const [showPhoto, setShowPhoto] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const photo = photoRef.current;
    if (!canvas || !photo) return;

    let engine: PortraitEngine | null = null;
    const start = () => {
      engine ??= new PortraitEngine({ canvas, photo, onNumbers });
      engineRef.current = engine;
      setPortrait(engine);
    };
    if (photo.complete && photo.naturalWidth) start();
    else photo.addEventListener("load", start, { once: true });

    const observer = new ResizeObserver(() => engine?.resize());
    observer.observe(canvas);

    return () => {
      photo.removeEventListener("load", start);
      observer.disconnect();
      engine?.destroy();
      engineRef.current = null;
      setPortrait(null);
    };
  }, [engineRef, onNumbers]);

  const photoVisible = showPhoto && law === null;
  const follow = (event: React.PointerEvent) =>
    engineRef.current?.movePointer(event.clientX, event.clientY);

  return (
    <button
      type="button"
      className={styles.portrait}
      aria-pressed={photoVisible}
      aria-label="Portrait of Guilherme made of particles. Press to see the photo."
      data-law={law ?? undefined}
      onClick={() => {
        if (law === null) setShowPhoto(!showPhoto);
      }}
      onPointerDown={follow}
      onPointerMove={follow}
      onPointerLeave={() => engineRef.current?.releasePointer()}
    >
      <canvas ref={canvasRef} data-portrait />
      <Image
        ref={photoRef}
        src="/images/portrait.jpg"
        alt=""
        width={500}
        height={600}
        loading="eager"
        unoptimized
      />
    </button>
  );
}
