import type { ReactNode } from "react";
import styles from "../../components/EditorialPage.module.css";

export type JournalArticleProps = {
  category: string;
  title: string;
  published: string;
  author: string;
  children: ReactNode;
};

export default function JournalArticle({ category, title, published, author, children }: JournalArticleProps) {
  return (
    <article className={styles.article}>
      <header className={styles.articleHeader}>
        <p className={styles.eyebrow}>{category}</p>
        <h1>{title}</h1>
        <p className={styles.articleMeta}>{published} · {author}</p>
      </header>
      <div className={styles.articleBody}>{children}</div>
    </article>
  );
}
