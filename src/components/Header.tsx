import Link from "next/link";
import { usePathname } from "next/navigation";
import type { RefObject } from "react";
import { site } from "@/content/site";
import { CodeIcon, SaucerIcon } from "./icons";
import styles from "./Header.module.scss";

const links = [
  { label: "Home", href: "/" },
  { label: "News", href: "/#news" },
  { label: "Papers", href: "/#papers" },
  { label: "Background", href: "/background" },
];

interface HeaderProps {
  onPlay: () => void;
  playButton: RefObject<HTMLButtonElement | null>;
}

export function Header({ onPlay, playButton }: HeaderProps) {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <button
        ref={playButton}
        type="button"
        className={styles.play}
        onClick={onPlay}
      >
        <SaucerIcon />
        Play
      </button>
      <a className={styles.code} href={site.repository}>
        <CodeIcon />
        Site code
      </a>
      <nav aria-label="Main">
        {links.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            aria-current={
              href === pathname && href !== "/" ? "page" : undefined
            }
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
