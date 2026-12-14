"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "./PdfDialog.module.css";

export type PdfPreview = {
  title: string;
  path: string;
};

export default function PdfDialog({
  preview,
  onClose,
}: {
  preview: PdfPreview | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!preview) return;

    const siteRoot = document.getElementById("site-root");
    const demonstrationNotice = document.querySelector<HTMLElement>("[data-demonstration-notice]");
    const previousOverflow = document.body.style.overflow;
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    siteRoot?.setAttribute("inert", "");
    demonstrationNotice?.setAttribute("inert", "");
    closeButton.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialog.current) return;
      const focusable = Array.from(
        dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe'),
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
      siteRoot?.removeAttribute("inert");
      demonstrationNotice?.removeAttribute("inert");
      document.removeEventListener("keydown", onKeyDown);
      returnFocus.current?.focus();
    };
  }, [onClose, preview]);

  if (!preview || typeof document === "undefined") return null;

  return createPortal(
    <div className={styles.backdrop}>
      <div
        ref={dialog}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-dialog-title"
      >
        <header className={styles.header}>
          <h2 id="pdf-dialog-title" className={styles.title}>{preview.title}</h2>
          <a className={styles.download} href={preview.path} download>
            Download PDF
          </a>
          <button ref={closeButton} className={styles.close} type="button" aria-label="Close document preview" onClick={onClose}>
            ×
          </button>
        </header>
        <div className={styles.frameWrap}>
          <iframe className={styles.frame} src={preview.path} title={`${preview.title} PDF preview`} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
