"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./SiteChrome.module.css";

const primaryLinks = [
  { href: "/#vault", label: "The Vault" },
  { href: "/about", label: "About Vaultier" },
  { href: "/journal", label: "Journal" },
  { href: "/private-enquiry", label: "Private Enquiry" },
];

export default function SiteHeader({ sticky = false }: { sticky?: boolean }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const background = [
      document.querySelector<HTMLElement>("main"),
      document.querySelector<HTMLElement>("footer"),
      document.querySelector<HTMLElement>("[data-demonstration-notice]"),
    ].filter((element): element is HTMLElement => Boolean(element));
    document.body.style.overflow = "hidden";
    background.forEach((element) => element.setAttribute("inert", ""));
    closeButton.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        menuButton.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !panel.current) return;
      const focusable = Array.from(
        panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      const first = focusable[0];
      const last = focusable.at(-1);

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element) => element.removeAttribute("inert"));
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header className={`${styles.header} ${sticky ? styles.headerSticky : ""}`}>
        <Link className={styles.wordmark} href="/" aria-label="Vaultier home">
          VLTR
        </Link>
        <nav className={styles.desktopNav} aria-label="Primary navigation">
          {primaryLinks.map((link) => (
            <a key={link.href} href={link.href}>{link.label}</a>
          ))}
        </nav>
        <div className={styles.headerActions}>
          <a className={styles.accessLink} href="/private-client-access">Client Access</a>
          <button
            ref={menuButton}
            className={styles.menuButton}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-site-menu"
            onClick={() => setOpen(true)}
          >
            Menu+
          </button>
        </div>
      </header>

      {open ? (
        <div
          ref={panel}
          id="mobile-site-menu"
          className={styles.mobilePanel}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className={styles.mobilePanelHeader}>
            <span className={styles.wordmark}>VLTR</span>
            <button
              ref={closeButton}
              className={styles.mobileClose}
              type="button"
              aria-label="Close menu"
              onClick={() => {
                setOpen(false);
                menuButton.current?.focus();
              }}
            >
              ×
            </button>
          </div>
          <nav className={styles.mobileNav} aria-label="Mobile navigation">
            {primaryLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
            ))}
          </nav>
          <div className={styles.mobileAccess}>
            <a href="/private-client-access">Private Client Access</a>
            <a href="/professional-access">Professional Access</a>
          </div>
        </div>
      ) : null}
    </>
  );
}
