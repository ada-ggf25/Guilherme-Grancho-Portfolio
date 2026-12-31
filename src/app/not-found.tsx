import Link from "next/link";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <div className={styles.page}>
      <h1>This page does not exist</h1>
      <p>
        <Link href="/">Back to the homepage</Link>
      </p>
    </div>
  );
}
