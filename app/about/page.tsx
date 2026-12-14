import type { Metadata } from "next";
import styles from "../components/EditorialPage.module.css";
import SiteFooterNew from "../components/SiteFooterNew";
import SiteHeader from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "About Vaultier",
  description: "Vaultier combines a living collection record with private, experienced stewardship.",
};

const principles = [
  {
    eyebrow: "The Vaultier Record",
    title: "Preserve the identity, history and value of every piece",
    copy: "Each Record brings together ownership, provenance, documentation, valuation, condition and location. It develops as the piece is insured, moved, restored, sold, gifted or inherited.",
  },
  {
    eyebrow: "White Glove",
    title: "A small team, dedicated to the collection",
    copy: "Vaultier coordinates the work each piece requires, from insurance and valuation to restoration, maintenance, transport and storage.",
  },
  {
    eyebrow: "The Private Guild",
    title: "Independent specialists for considered decisions",
    copy: "Approved and vetted specialists provide relevant expertise in provenance, authenticity, condition, value and care when the collection requires it.",
  },
  {
    eyebrow: "Collection Guidance",
    title: "Support before a piece is acquired or sold",
    copy: "Independent perspective helps collectors and their representatives make better-informed decisions while preserving the context of every addition and departure.",
  },
] as const;

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <SiteHeader sticky />
      <main>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>About Vaultier</p>
          <h1>Private stewardship, built around the life of a collection.</h1>
          <p className={styles.heroLead}>
            Vaultier gives every valuable piece a permanent digital record and connects that record to the experienced
            people who help protect, care for and develop the collection.
          </p>
        </header>

        <section className={styles.principles} aria-label="How Vaultier works">
          {principles.map((principle) => (
            <article key={principle.eyebrow} className={styles.principle}>
              <p className={styles.eyebrow}>{principle.eyebrow}</p>
              <h2>{principle.title}</h2>
              <p>{principle.copy}</p>
            </article>
          ))}
        </section>

        <section className={styles.statement}>
          <div className={styles.statementCopy}>
            <p className={styles.eyebrow}>Private by design</p>
            <h2>Discretion is part of the service, not an afterthought.</h2>
            <p>
              Permission-based access supports collectors, family offices, trustees, personal assistants and other
              authorised representatives, with each person seeing only what they are entrusted to manage.
            </p>
          </div>
          <div className={styles.statementAside}>
            <a href="/private-enquiry"><span>Make a private enquiry</span><span aria-hidden="true">→</span></a>
            <a href="/private-client-access"><span>Private client access</span><span aria-hidden="true">→</span></a>
            <a href="/professional-access"><span>Professional access</span><span aria-hidden="true">→</span></a>
          </div>
        </section>
      </main>
      <SiteFooterNew />
    </div>
  );
}
