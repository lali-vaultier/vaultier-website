import styles from "./SiteChrome.module.css";

export default function DemonstrationNotice() {
  return (
    <aside className={styles.notice} role="note" aria-label="Demonstration notice" data-demonstration-notice>
      <span>Illustrative collection. All ownership details, valuations, specialist reports and collection histories are fictional and provided for demonstration purposes only.</span>
      <a href="/disclaimer#demonstration-content">Full notice</a>
    </aside>
  );
}
