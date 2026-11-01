export type LayoutItem = { key: string; hidden?: boolean };
export type ProductLayout = { sections: LayoutItem[]; info: LayoutItem[]; side_by_side: boolean; gallery_right: boolean };

export const SECTION_LABELS: Record<string, string> = {
  gallery: "Photos / vidéos",
  info: "Informations & achat",
  trust: "Avantages (Pourquoi choisir)",
  specs: "Caractéristiques techniques",
  video: "Vidéos du produit",
  desc: "Descriptif",
  reviews: "Avis clients",
  faq: "Questions fréquentes",
  related: "Vous aimerez aussi",
};
export const INFO_LABELS: Record<string, string> = {
  header: "Prix",
  options: "Tissus, couleurs & options",
  buttons: "Boutons de commande",
  links: "Livraison & liens",
  bundle: "Liste des produits",
};

export const DEFAULT_LAYOUT: ProductLayout = {
  sections: Object.keys(SECTION_LABELS).map((key) => ({ key })),
  info: Object.keys(INFO_LABELS).map((key) => ({ key })),
  side_by_side: true,
  gallery_right: false,
};

/** Keep saved order, drop unknown keys, append any missing ones. */
function merge(saved: LayoutItem[] | undefined, keys: string[]): LayoutItem[] {
  const out = (saved ?? []).filter((x, i, a) => keys.includes(x.key) && a.findIndex((y) => y.key === x.key) === i);
  for (const k of keys) if (!out.some((x) => x.key === k)) out.push({ key: k });
  return out;
}

export function normalizeLayout(l?: Partial<ProductLayout> | null): ProductLayout {
  let sections = merge(l?.sections, Object.keys(SECTION_LABELS));
  // Upgrade layouts saved before videos became a separately movable block.
  if (l?.sections && !l.sections.some((item) => item.key === "video")) {
    const details = ["specs", "video", "desc", "reviews"];
    const anchor = sections.findIndex((item) => details.includes(item.key));
    const remaining = sections.filter((item) => !details.includes(item.key) && item.key !== "related");
    remaining.splice(Math.min(anchor, remaining.length), 0, ...details.flatMap((key) => sections.filter((item) => item.key === key)));
    sections = [...remaining, ...sections.filter((item) => item.key === "related")];
  }
  // Introduce FAQs without moving existing sections or displacing final recommendations.
  if (l?.sections && !l.sections.some((item) => item.key === "faq")) {
    const faq = sections.find((item) => item.key === "faq");
    sections = sections.filter((item) => item.key !== "faq");
    const relatedIndex = sections.findIndex((item) => item.key === "related");
    if (faq) sections.splice(relatedIndex < 0 ? sections.length : relatedIndex, 0, faq);
  }
  return {
    sections,
    info: merge(l?.info, Object.keys(INFO_LABELS)),
    side_by_side: l?.side_by_side ?? true,
    gallery_right: l?.gallery_right ?? false,
  };
}

/** Group visible sections into render rows; gallery+info adjacent become one side-by-side row. */
export function layoutRows(l: ProductLayout): string[][] {
  const vis = l.sections.filter((s) => !s.hidden).map((s) => s.key);
  const rows: string[][] = [];
  for (let i = 0; i < vis.length; i++) {
    const a = vis[i], b = vis[i + 1];
    if (l.side_by_side && b && ((a === "gallery" && b === "info") || (a === "info" && b === "gallery"))) {
      rows.push(l.gallery_right ? ["info", "gallery"] : ["gallery", "info"]);
      i++;
    } else rows.push([a]);
  }
  return rows;
}
