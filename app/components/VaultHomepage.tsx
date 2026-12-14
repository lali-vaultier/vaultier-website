"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { HomepageMaster, VaultAsset, VaultCategory, VaultDocument } from "../_data/vaultier";
import { assetPath, formatDate, formatSterling } from "../_data/vaultier";
import PdfDialog, { type PdfPreview } from "./PdfDialog";
import SiteFooterNew from "./SiteFooterNew";
import SiteHeader from "./SiteHeader";
import styles from "./VaultHomepage.module.css";

const categoryLabels: Record<VaultCategory, string> = {
  jewellery: "Jewellery",
  art: "Fine art",
  handbag: "Handbag",
  watch: "Watch",
};

const shapeClasses: Record<VaultCategory, string> = {
  jewellery: styles.shapeJewellery,
  art: styles.shapeArt,
  handbag: styles.shapeHandbag,
  watch: styles.shapeWatch,
};

const serviceItems = [
  {
    eyebrow: "The Vaultier Record",
    title: "One living record for every piece",
    copy: "Ownership, provenance, valuations, condition, insurance and location are brought together and kept current throughout the life of each object.",
  },
  {
    eyebrow: "White Glove",
    title: "Your collection in experienced hands",
    copy: "Vaultier coordinates the work each piece requires—from insurance and valuation to restoration, maintenance, transport and storage.",
  },
  {
    eyebrow: "The Private Guild",
    title: "Independent expertise, called when needed",
    copy: "Approved specialists support authentication, conservation, valuation and care. Their reports become part of the collection’s enduring record.",
  },
  {
    eyebrow: "Collection Guidance",
    title: "Better-informed acquisitions and sales",
    copy: "Independent perspective on provenance, condition and value helps collectors make considered decisions before a piece enters or leaves the collection.",
  },
] as const;

type ChapterId = "identity" | "value" | "condition" | "continuity";

const documentPatterns: Record<Exclude<ChapterId, "continuity">, RegExp> = {
  identity: /acquisition|provenance|gemstone|material|mechanical/i,
  value: /valuation|insurance/i,
  condition: /condition|maintenance|service|restoration|conservation|transport/i,
};

function documentsForChapter(asset: VaultAsset, chapter: ChapterId) {
  return chapter === "continuity"
    ? []
    : asset.documents.filter((document) => documentPatterns[chapter].test(document.title));
}

function PiecePlaceholder({ asset, large = false }: { asset: VaultAsset; large?: boolean }) {
  return (
    <div
      className={`${styles.placeholderShape} ${shapeClasses[asset.category]}`}
      role="img"
      aria-label={`Production image pending — ${asset.name}`}
      data-large={large ? "true" : undefined}
    />
  );
}

function maskedValue(value: number, visible: boolean) {
  return visible ? formatSterling(value) : "••••••••";
}

function CursorBlurHeadline({ children }: { children: string }) {
  const heading = useRef<HTMLHeadingElement>(null);

  const onPointerMove = (event: PointerEvent<HTMLHeadingElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--cursor-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--cursor-y", `${event.clientY - rect.top}px`);
    event.currentTarget.dataset.cursorActive = "true";
  };

  return (
    <h1
      ref={heading}
      className={styles.heroTitle}
      data-text={children}
      onPointerMove={onPointerMove}
      onPointerLeave={(event) => {
        event.currentTarget.dataset.cursorActive = "false";
      }}
    >
      <span>{children}</span>
      <span className={styles.heroBlur} aria-hidden="true">{children}</span>
    </h1>
  );
}

export default function VaultHomepage({ master }: { master: HomepageMaster }) {
  const [selectedId, setSelectedId] = useState(master.assets[0]?.id ?? "");
  const [valuesVisible, setValuesVisible] = useState(!master.values_hidden_by_default);
  const [activeChapter, setActiveChapter] = useState(0);
  const [preview, setPreview] = useState<PdfPreview | null>(null);
  const [announcement, setAnnouncement] = useState("Collection values are hidden");
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);
  const selected = master.assets.find((asset) => asset.id === selectedId) ?? master.assets[0];

  const closePreview = useCallback(() => setPreview(null), []);

  useEffect(() => {
    const observers = chapterRefs.current.map((element, index) => {
      if (!element) return null;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveChapter(index);
        },
        { rootMargin: "-35% 0px -45%", threshold: 0.05 },
      );
      observer.observe(element);
      return observer;
    });

    return () => observers.forEach((observer) => observer?.disconnect());
  }, [selectedId]);

  if (!selected) return null;

  const selectPiece = (asset: VaultAsset) => {
    const update = () => {
      setSelectedId(asset.id);
      setActiveChapter(0);
      setAnnouncement(`${asset.name} selected`);
    };
    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => void;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) update();
    else if (transitionDocument.startViewTransition) transitionDocument.startViewTransition(update);
    else update();
  };

  const onPieceKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % master.assets.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + master.assets.length) % master.assets.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = master.assets.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextAsset = master.assets[nextIndex];
    selectPiece(nextAsset);
    document.querySelector<HTMLButtonElement>(`[data-piece-index="${nextIndex}"]`)?.focus();
  };

  const chapters = [
    {
      id: "identity" as const,
      title: "Identity and ownership",
      body: `${selected.name} is recorded to ${selected.owner}, with its acquisition date, defining description and present location held together in one traceable record.`,
      facts: [
        ["Owner", selected.owner],
        ["Location", selected.location],
        ["Acquired", formatDate(selected.acquisition_date)],
        ["Record ID", selected.id],
      ],
    },
    {
      id: "value" as const,
      title: "Value and protection",
      body: "The latest valuation, acquisition value and insurance period remain attached to the piece, making changes visible without separating them from the object’s history.",
      facts: [
        ["Current value", maskedValue(selected.value, valuesVisible)],
        ["Acquisition value", maskedValue(selected.acquisition_value, valuesVisible)],
        ["Valuation date", formatDate(selected.valuation_date)],
        ["Insurance to", formatDate(selected.insurance_end)],
      ],
    },
    {
      id: "condition" as const,
      title: "Condition and stewardship",
      body: `Condition evidence and specialist work are kept with the piece. ${selected.documents.length} supporting documents make care decisions available to authorised representatives over time.`,
      facts: [
        ["Condition", selected.condition],
        ["Documents", `${selected.documents.length} attached`],
        ["Insured value", maskedValue(selected.insured_value, valuesVisible)],
        ["Category", categoryLabels[selected.category]],
      ],
    },
    {
      id: "continuity" as const,
      title: "Continuity and legacy",
      body: "A portable Record keeps the piece’s essential history intact through movement, care, insurance, transfer and succession—so its context is not lost when responsibility changes hands.",
      facts: [
        ["Record status", "Complete demonstration record"],
        ["Collection", master.collection],
        ["Collection pieces", `${master.collection_count}`],
        ["As of", formatDate(master.as_of)],
      ],
    },
  ];

  const openDocument = (document: VaultDocument) => {
    setPreview({ title: `${document.title} — ${selected.name}`, path: assetPath(document.path) });
  };

  const openRecord = () => {
    setPreview({ title: `Complete Vaultier Record — ${selected.name}`, path: assetPath(selected.record_path) });
  };

  return (
    <div id="site-root" className={styles.page}>
      <a className={styles.skipLink} href="#main-content">Skip to main content</a>
      <SiteHeader sticky />

      <main id="main-content">
        <section className={styles.hero} aria-labelledby="home-heading">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Private collection management</p>
            <CursorBlurHeadline>Grow and preserve your collection through time with Vaultier.</CursorBlurHeadline>
            <p className={styles.heroLead}>
              A permanent digital record for every valuable piece, supported by experienced people who coordinate its
              insurance, value, care and continuity.
            </p>
            <a className={styles.heroAction} href="#vault">
              <span>Enter the illustrative Vault</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
          <dl className={styles.heroFacts}>
            <div><dt>Collection</dt><dd>{master.collection}</dd></div>
            <div><dt>Pieces</dt><dd>{master.collection_count}</dd></div>
            <div><dt>As of</dt><dd>{formatDate(master.as_of)}</dd></div>
          </dl>
        </section>

        <section id="vault" className={styles.vault} aria-labelledby="vault-heading">
          <div className={styles.sectionIntro}>
            <div>
              <p className={styles.eyebrow}>Inside the Vault</p>
              <h2 id="vault-heading" className={styles.sectionTitle}>{master.collection}</h2>
            </div>
            <div className={styles.sectionIntroAside}>
              <p>
                Explore a piece from the collection. Each selection carries its own identity, value, condition and
                supporting documentation into the Record below.
              </p>
              <div className={styles.collectionSummary}>
                <span className={styles.collectionValue}>
                  <span>Collection value</span>
                  <strong>{maskedValue(master.collection_value, valuesVisible)}</strong>
                </span>
                <button
                  className={styles.eyeButton}
                  type="button"
                  aria-pressed={valuesVisible}
                  aria-label={valuesVisible ? "Hide collection values" : "Show collection values"}
                  onClick={() => {
                    const next = !valuesVisible;
                    setValuesVisible(next);
                    setAnnouncement(next ? "Collection values are visible" : "Collection values are hidden");
                  }}
                >
                  <span className={`${styles.eyeIcon} ${valuesVisible ? "" : styles.eyeIconHidden}`} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div id="vault-pieces" className={styles.pieceGrid} role="radiogroup" aria-label="Featured collection pieces">
            {master.assets.map((asset, index) => (
              <button
                key={asset.id}
                className={styles.pieceCard}
                type="button"
                role="radio"
                aria-checked={asset.id === selected.id}
                tabIndex={asset.id === selected.id ? 0 : -1}
                data-piece-index={index}
                onClick={() => selectPiece(asset)}
                onKeyDown={(event) => onPieceKeyDown(event, index)}
              >
                <span className={styles.pieceThumb}>
                  <PiecePlaceholder asset={asset} />
                  <span className={styles.placeholderLabel}>Development placeholder · production imagery pending</span>
                </span>
                <span className={styles.pieceMeta}>
                  <span className={styles.pieceIndex}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <span>{categoryLabels[asset.category]}</span>
                  </span>
                  <span className={styles.pieceName}>{asset.name}</span>
                  <span className={styles.piecePrice}>{maskedValue(asset.value, valuesVisible)}</span>
                </span>
              </button>
            ))}
          </div>

          <article className={styles.selectedStage} aria-live="polite">
            <div className={styles.selectedVisual} data-category={selected.category}>
              <p className={styles.selectedVisualLabel}>Development placeholder · production imagery pending</p>
              <PiecePlaceholder asset={selected} large />
            </div>
            <div className={styles.selectedCopy}>
              <p className={styles.eyebrow}>{categoryLabels[selected.category]} · {selected.id}</p>
              <h3>{selected.name}</h3>
              <p className={styles.selectedDescription}>{selected.description}</p>
              <dl className={styles.selectedFacts}>
                <div><dt>Owner</dt><dd>{selected.owner}</dd></div>
                <div><dt>Location</dt><dd>{selected.location}</dd></div>
                <div><dt>Value</dt><dd>{maskedValue(selected.value, valuesVisible)}</dd></div>
                <div><dt>Documents</dt><dd>{selected.documents.length} verified demo files</dd></div>
              </dl>
            </div>
          </article>
        </section>

        <section id="record" className={styles.record} aria-labelledby="record-heading">
          <header className={styles.recordIntro}>
            <p className={styles.eyebrow}>The Vaultier Record</p>
            <h2 id="record-heading">A piece’s story, kept intact.</h2>
            <p>
              Follow the selected piece through four chapters. The narrative and every document below are drawn from
              the supplied demonstration record.
            </p>
          </header>

          <div className={styles.recordJourney}>
            <aside className={styles.recordObject} aria-label={`Selected record: ${selected.name}`}>
              <div className={styles.recordObjectVisual}>
                <PiecePlaceholder asset={selected} large />
              </div>
              <div className={styles.recordObjectMeta}>
                <p className={styles.eyebrow}>{categoryLabels[selected.category]} · {selected.id}</p>
                <h3>{selected.name}</h3>
                <p>{selected.documents.length} supporting documents</p>
              </div>
              <div className={styles.recordProgress} aria-label={`Chapter ${activeChapter + 1} of 4`}>
                {chapters.map((chapter, index) => (
                  <span key={chapter.id} className={index <= activeChapter ? styles.progressActive : ""} />
                ))}
              </div>
            </aside>

            <div className={styles.chapters}>
              {chapters.map((chapter, index) => {
                const documents = documentsForChapter(selected, chapter.id);
                return (
                  <article
                    key={`${selected.id}-${chapter.id}`}
                    ref={(element) => { chapterRefs.current[index] = element; }}
                    className={styles.chapter}
                    aria-labelledby={`chapter-${chapter.id}`}
                  >
                    <p className={styles.chapterIndex}>Chapter {String(index + 1).padStart(2, "0")}</p>
                    <h3 id={`chapter-${chapter.id}`}>{chapter.title}</h3>
                    <p className={styles.chapterBody}>{chapter.body}</p>
                    <div className={styles.chapterFacts}>
                      {chapter.facts.map(([label, value]) => (
                        <div key={label} className={styles.chapterFact}>
                          <span>{label}</span>
                          <strong>{value}</strong>
                        </div>
                      ))}
                    </div>
                    {documents.length > 0 ? (
                      <div className={styles.documents} aria-label={`${chapter.title} documents`}>
                        {documents.map((document) => (
                          <button key={document.reference} className={styles.documentButton} type="button" onClick={() => openDocument(document)}>
                            <span>
                              <span className={styles.documentTitle}>{document.title}</span>
                              <span className={styles.documentMeta}>{document.issuer} · {formatDate(document.date)} · {document.reference}</span>
                            </span>
                            <span aria-hidden="true">↗</span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>

          <div className={styles.completeRecord}>
            <div>
              <p className={styles.eyebrow}>The complete Record</p>
              <h2>{selected.name}, preserved beyond the object.</h2>
              <p>
                The complete sample brings the piece’s core details into one portable document. It is fictional and
                provided solely to demonstrate how a Vaultier Record may be structured.
              </p>
            </div>
            <div className={styles.recordActions}>
              <button className={styles.recordAction} type="button" onClick={openRecord}>
                <span>View complete Record</span><span aria-hidden="true">↗</span>
              </button>
              <a className={styles.recordAction} href={assetPath(selected.record_path)} download>
                <span>Download sample Record</span><span aria-hidden="true">↓</span>
              </a>
              <button className={styles.recordAction} type="button" onClick={() => {
                document.getElementById("vault-pieces")?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}>
                <span>Explore another piece</span><span aria-hidden="true">↑</span>
              </button>
            </div>
          </div>
        </section>

        <section className={styles.services} aria-labelledby="services-heading">
          <header className={styles.servicesHeader}>
            <div>
              <p className={styles.eyebrow}>Beyond the platform</p>
              <h2 id="services-heading">Technology, joined by stewardship.</h2>
            </div>
            <p>
              Vaultier connects the living record to the people and decisions that preserve a collection through time.
            </p>
          </header>
          <div className={styles.serviceGrid}>
            {serviceItems.map((item) => (
              <article key={item.eyebrow} className={styles.serviceItem}>
                <p className={styles.eyebrow}>{item.eyebrow}</p>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="security" className={styles.access} aria-labelledby="access-heading">
          <div className={styles.accessCopy}>
            <p className={styles.eyebrow}>Private Client Access</p>
            <h2 id="access-heading">A collection, available only to the people entrusted with it.</h2>
            <p>
              Permission-based access gives collectors, family offices and authorised representatives the right level
              of visibility, while sensitive collection information remains deliberately private.
            </p>
          </div>
          <div className={styles.accessPanel}>
            <a href="/private-enquiry"><span>Make a private enquiry</span><span aria-hidden="true">→</span></a>
            <a href="/private-client-access"><span>Private client access</span><span aria-hidden="true">→</span></a>
            <a href="/professional-access"><span>Professional access</span><span aria-hidden="true">→</span></a>
          </div>
        </section>
      </main>

      <SiteFooterNew />
      <p className={styles.liveRegion} aria-live="polite">{announcement}</p>
      <PdfDialog preview={preview} onClose={closePreview} />
    </div>
  );
}
