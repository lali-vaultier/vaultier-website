import styles from "./SiteChrome.module.css";

export default function SiteFooterNew() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <p className={styles.footerMark} aria-hidden="true">VLTR</p>
        <nav className={styles.footerNav} aria-label="Company navigation">
          <a href="/about">About Vaultier</a>
          <a href="/journal">Journal</a>
          <a href="/private-enquiry">Private Enquiry</a>
          <a href="/professional-access">Professional Access</a>
        </nav>
        <nav className={styles.footerAccess} aria-label="Legal navigation">
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Use</a>
          <a href="/disclaimer">Legal Disclaimer</a>
          <a href="mailto:applications@accessvaultier.co">Contact</a>
        </nav>
      </div>
      <div className={styles.footerBottom}>
        <p className={styles.footerDisclosure}>
          Illustrative collection. All ownership details, valuations, specialist reports and collection histories are
          fictional and provided for demonstration purposes only. Referenced makers and products are not affiliated
          with or endorsed by Vaultier.
        </p>
        <span>© 2026 Vaultier FZ-LLC</span>
      </div>
    </footer>
  );
}
