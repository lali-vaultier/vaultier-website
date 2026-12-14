import type { Metadata } from "next";
import styles from "../components/EditorialPage.module.css";
import SiteFooterNew from "../components/SiteFooterNew";
import SiteHeader from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "Journal — Vaultier",
  description: "Notes and perspectives on the stewardship of private collections.",
};

export default function JournalPage() {
  return (
    <div className={styles.page}>
      <SiteHeader sticky />
      <main>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>The Vaultier Journal</p>
          <h1>Perspectives on collections, care and continuity.</h1>
          <p className={styles.heroLead}>
            A future home for considered writing from Vaultier and invited specialists. No articles have been published yet.
          </p>
        </header>
        <section className={styles.journalBody} aria-labelledby="journal-status-heading">
          <div className={styles.emptyState}>
            <h2 id="journal-status-heading">The first Journal entries are being prepared.</h2>
            <div className={styles.emptyCopy}>
              <p>
                We will publish only reviewed, attributable material. Until then, this index remains intentionally empty
                rather than presenting fabricated editorial content.
              </p>
              <a href="/private-enquiry">Contact Vaultier</a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooterNew />
    </div>
  );
}
