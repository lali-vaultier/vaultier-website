import rawMaster from "./master.json";

export type VaultCategory = "jewellery" | "art" | "handbag" | "watch";

export type VaultDocument = {
  title: string;
  issuer: string;
  date: string;
  reference: string;
  path: string;
  fictional: true;
};

export type VaultAsset = {
  id: string;
  category: VaultCategory;
  name: string;
  description: string;
  acquisition_date: string;
  valuation_date: string;
  owner: string;
  location: string;
  document_count: number;
  documents: VaultDocument[];
  value: number;
  acquisition_value: number;
  currency: "GBP";
  condition: string;
  insurance_start: string;
  insurance_end: string;
  insured_value: number;
  record_path: string;
  fictional: true;
};

export type VaultierMaster = {
  fictional: true;
  collection: string;
  owner: string;
  currency: "GBP";
  collection_count: number;
  collection_value: number;
  as_of: string;
  values_hidden_by_default: boolean;
  guild: Array<{ name: string; fictional: true }>;
  assets: VaultAsset[];
  featured_value: number;
  remaining_count: number;
  remaining_value: number;
};

export type HomepageMaster = Pick<
  VaultierMaster,
  "collection" | "currency" | "collection_count" | "collection_value" | "as_of" | "values_hidden_by_default" | "assets"
>;

export const vaultierMaster = rawMaster as VaultierMaster;

export const homepageMaster: HomepageMaster = {
  collection: vaultierMaster.collection,
  currency: vaultierMaster.currency,
  collection_count: vaultierMaster.collection_count,
  collection_value: vaultierMaster.collection_value,
  as_of: vaultierMaster.as_of,
  values_hidden_by_default: vaultierMaster.values_hidden_by_default,
  assets: vaultierMaster.assets,
};

export function assetPath(path: string) {
  return `/demo/${path}`;
}

export function formatSterling(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00Z`));
}
