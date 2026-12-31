"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Paper } from "@/content/papers";
import styles from "./PaperFigure.module.scss";

const THUMBNAIL = { width: 960, height: 720 };

type PaperFigureProps = Pick<Paper, "slug" | "title" | "figure">;

/** A small picture of the paper that opens its full figure. */
export function PaperFigure({ slug, title, figure }: PaperFigureProps) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const { alt, width, height, credit } = figure;

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.thumbnail}
        aria-label={`Enlarge the figure of ${title}`}
        onClick={() => setOpen(true)}
      >
        <Image
          src={`/images/papers/${slug}-thumb.webp`}
          alt=""
          {...THUMBNAIL}
          sizes="(max-width: 560px) 104px, 210px"
        />
      </button>
      {open && (
        <dialog
          ref={dialog}
          className={styles.viewer}
          aria-label="Enlarged figure"
          onClose={() => setOpen(false)}
          onClick={(event) => {
            // A click on the backdrop lands on the dialog itself.
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
        >
          <Image
            src={`/images/papers/${slug}.webp`}
            alt={alt}
            width={width}
            height={height}
            unoptimized
          />
          <div className={styles.bar}>
            {credit && (
              <p>
                {credit.before}
                <a href={credit.href}>{credit.label}</a>
                {credit.after}
              </p>
            )}
            <button type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
