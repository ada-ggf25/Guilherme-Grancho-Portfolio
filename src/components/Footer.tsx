import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import styles from "./Footer.module.scss";

export function Footer() {
  const onHomepage = usePathname() === "/";

  return (
    <footer className={styles.footer}>
      <a href={`mailto:${site.email}`}>{site.email}</a>
      {onHomepage ? (
        <Link href="/background">Education, research, teaching and awards</Link>
      ) : (
        <Link href="/">Back to the homepage</Link>
      )}
    </footer>
  );
}
