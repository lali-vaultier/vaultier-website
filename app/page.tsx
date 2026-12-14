import type { Metadata } from "next";
import { homepageMaster } from "./_data/vaultier";
import VaultHomepage from "./components/VaultHomepage";

export const metadata: Metadata = {
  title: "Vaultier — Grow and preserve your collection",
  description: "Private collection management through one living record, experienced stewardship and trusted specialist support.",
};

export default function HomePage() {
  return <VaultHomepage master={homepageMaster} />;
}
