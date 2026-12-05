import { useQuery } from "@tanstack/react-query";
import { db } from "./data";
import { formatMAD } from "./pricing";

export type DocKind = "devis" | "commande" | "livraison" | "facture" | "avoir" | "retour";
export type DocItem = { title: string; qty: number; price: number; product_id?: string | null };
export type Doc = {
  id: string; kind: DocKind; number: string; customer_name: string; phone: string; city: string; address: string;
  items: DocItem[]; total: number; status: string; doc_date: string; due_date: string | null; notes: string; source_id: string | null; created_at: string;
  order_id?: string | null; print_count?: number;
  driver_name?: string; driver_phone?: string; sales_name?: string; sales_phone?: string;
};
export type StaffRole = "livreur" | "commercial";
export type Staff = { id: string; role: StaffRole; name: string; phone: string };
export const STAFF_ROLES: Record<StaffRole, string> = { livreur: "Livreur", commercial: "Commercial" };

/** Label of the shipping line added to order totals and documents. */
export const SHIPPING_LABEL = "Frais de livraison";
export const cleanShipping = (v: unknown) => { const n = Math.round(Number(v) * 100) / 100; return Number.isFinite(n) && n > 0 ? n : 0; };
/** Order total after replacing the previous shipping fee by the new one. */
export const totalWithShipping = (total: number, oldShipping: number, newShipping: number) =>
  Math.max(0, Number(total) - cleanShipping(oldShipping)) + cleanShipping(newShipping);
/** Livreur / commercial lines printed on a document (empty names are skipped). */
export const docPeople = (d: Pick<Doc, "driver_name" | "driver_phone" | "sales_name" | "sales_phone">) =>
  [{ label: STAFF_ROLES.livreur, name: d.driver_name ?? "", phone: d.driver_phone ?? "" }, { label: STAFF_ROLES.commercial, name: d.sales_name ?? "", phone: d.sales_phone ?? "" }].filter((p) => p.name.trim());
export type Payment = { id: string; invoice_id: string | null; customer_name: string; amount: number; method: string; paid_at: string; notes: string };

export const KINDS: Record<DocKind, { label: string; title: string; prefix: string; statuses: string[]; convert: DocKind[] }> = {
  devis: { label: "Devis", title: "Devis", prefix: "DV", statuses: ["brouillon", "envoyé", "accepté", "refusé"], convert: ["commande", "facture"] },
  commande: { label: "Commandes clients", title: "Commande client", prefix: "BC", statuses: ["brouillon", "confirmée", "livrée", "annulée"], convert: ["livraison", "facture"] },
  livraison: { label: "Bons de livraison", title: "Bon de livraison", prefix: "BL", statuses: ["brouillon", "expédié", "livré"], convert: ["facture", "retour"] },
  facture: { label: "Factures clients", title: "Facture", prefix: "FA", statuses: ["brouillon", "validée", "annulée"], convert: ["avoir"] },
  avoir: { label: "Avoirs clients", title: "Avoir", prefix: "AV", statuses: ["brouillon", "validé"], convert: [] },
  retour: { label: "Retours clients", title: "Retour client", prefix: "RT", statuses: ["en attente", "reçu", "remboursé"], convert: ["avoir"] },
};

export const docTotal = (items: DocItem[]) => items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);

export function nextNumber(kind: DocKind, existing: { number: string }[]) {
  const y = new Date().getFullYear();
  const p = `${KINDS[kind].prefix}-${y}-`;
  const max = existing.filter((d) => d.number.startsWith(p)).reduce((m, d) => Math.max(m, Number(d.number.slice(p.length)) || 0), 0);
  return p + String(max + 1).padStart(4, "0");
}

/** Amount still owed on an invoice after payments. */
export const invoiceDue = (inv: Doc, pays: Payment[]) =>
  Number(inv.total) - pays.filter((p) => p.invoice_id === inv.id).reduce((s, p) => s + Number(p.amount), 0);

/** Aged-balance bucket by days past due date. */
export function ageBucket(due: string | null, today = new Date()): 0 | 1 | 2 | 3 | 4 {
  if (!due) return 0;
  const d = Math.floor((today.getTime() - new Date(due).getTime()) / 86400000);
  if (d <= 0) return 0;
  if (d <= 30) return 1;
  if (d <= 60) return 2;
  if (d <= 90) return 3;
  return 4;
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function printDocument(o: {
  title: string; number: string; date: string; store: string; customer: { name: string; phone: string; city: string; address: string };
  items: { title: string; qty: number; price: number; detail?: string }[]; total: number; extra?: string; duplicate?: boolean; people?: { label: string; name: string; phone: string }[];
}) {
  const people = (o.people ?? []).map((p) => `<b>${esc(p.label)} :</b> ${esc(p.name)}${p.phone ? ` — ${esc(p.phone)}` : ""}`).join("<br>");
  const rows = o.items.map((i) => `<tr><td>${esc(i.title)}${i.detail ? `<div class=d>${esc(i.detail)}</div>` : ""}</td><td>${i.qty}</td><td>${formatMAD(i.price)}</td><td>${formatMAD(i.qty * i.price)}</td></tr>`).join("");
  const html = (`<!doctype html><html lang=fr><head><meta charset=utf-8><title>${esc(o.title)} ${esc(o.number)}</title><style>
body{font-family:Arial,sans-serif;color:#111;padding:32px}h1{margin:0;letter-spacing:.2em}.top{display:flex;justify-content:space-between;border-bottom:3px solid #d90429;padding-bottom:16px}
.box{background:#f4f4f4;padding:12px;margin:20px 0;border-radius:6px}table{width:100%;border-collapse:collapse}th{background:#0a0a0a;color:#fff;text-align:left;padding:8px}td{padding:8px;border-bottom:1px solid #ddd}.d{font-size:11px;color:#666}
.t{text-align:right;font-size:20px;font-weight:bold;margin-top:16px}.t span{color:#d90429}.f{margin-top:40px;font-size:12px;color:#666}.dup{display:inline-block;border:3px solid #d90429;color:#d90429;font-weight:bold;letter-spacing:.3em;padding:4px 14px;margin-top:8px;transform:rotate(-4deg)}</style></head><body>
<div class=top><div><h1>${esc(o.store)}</h1><div>Paiement à la livraison</div></div><div style="text-align:right"><b>${esc(o.title)}</b><br>N° ${esc(o.number)}<br>${esc(o.date)}${o.duplicate ? `<br><span class=dup>DUPLICATA</span>` : ""}</div></div>
<div class=box><b>Client :</b> ${esc(o.customer.name)}<br><b>Téléphone :</b> ${esc(o.customer.phone)}<br><b>Ville :</b> ${esc(o.customer.city)}<br><b>Adresse :</b> ${esc(o.customer.address)}</div>${people ? `<div class=box>${people}</div>` : ""}
<table><thead><tr><th>Désignation</th><th>Qté</th><th>Prix unitaire</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
<div class=t>Total : <span>${formatMAD(o.total)}</span></div>${o.extra ? `<div class=f>${esc(o.extra)}</div>` : ""}
</body></html>`);
  printHtml(html);
}

/** Dans l'application Android, l'impression s'ouvre dans le navigateur du téléphone (le WebView ne sait pas imprimer). */
async function printHtml(html: string) {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const { Browser } = await import("@capacitor/browser");
      const data = btoa(unescape(encodeURIComponent(html)));
      await Browser.open({ url: `${window.location.origin}/print#${data}` });
      return;
    }
  } catch {}
  openPrintOverlay(html);
}

/** Aperçu d'impression intégré (fonctionne aussi dans l'application Android) avec bouton X pour fermer. */
function openPrintOverlay(html: string) {
  document.getElementById("print-overlay")?.remove();
  const wrap = document.createElement("div");
  wrap.id = "print-overlay";
  wrap.style.cssText = "position:fixed;inset:0;z-index:9999;background:#0a0a0a;display:flex;flex-direction:column";
  const bar = document.createElement("div");
  bar.style.cssText = "display:flex;gap:8px;justify-content:flex-end;align-items:center;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top))";
  const btn = (label: string, bg: string) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = label; b.style.cssText = `background:${bg};color:#fff;border:0;border-radius:999px;padding:8px 16px;font:600 14px Arial;cursor:pointer`; return b; };
  const print = btn("Imprimer", "#d90429");
  const close = btn("&#10005;", "#333");
  close.setAttribute("aria-label", "Fermer");
  const frame = document.createElement("iframe");
  frame.style.cssText = "flex:1;border:0;background:#fff;width:100%";
  frame.srcdoc = html;
  const doPrint = () => { try { frame.contentWindow?.focus(); frame.contentWindow?.print(); } catch {} };
  print.onclick = doPrint;
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") shut(); };
  const shut = () => { wrap.remove(); document.removeEventListener("keydown", onKey); };
  close.onclick = shut;
  document.addEventListener("keydown", onKey);
  frame.onload = () => setTimeout(doPrint, 300);
  bar.append(print, close);
  wrap.append(bar, frame);
  document.body.appendChild(wrap);
}

export const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "212")}?text=${encodeURIComponent(text)}`;

export const useDocs = () =>
  useQuery({ queryKey: ["documents"], queryFn: async () => ((await db.from("documents").select("*").order("created_at", { ascending: false })).data ?? []) as Doc[] });
export const usePayments = () =>
  useQuery({ queryKey: ["payments"], queryFn: async () => ((await db.from("payments").select("*").order("paid_at", { ascending: false })).data ?? []) as Payment[] });

export type OrderLike = { id: string; customer_name: string; phone: string; city: string; address: string; items: any; total: number; created_at: string; status?: string; shipping?: number; notes?: string | null };
export const useStaff = () =>
  useQuery({ queryKey: ["staff_members"], queryFn: async () => ((await db.from("staff_members").select("*").order("name")).data ?? []) as Staff[] });

/** Orders (site or direct) that do not yet have a document of the given kind. */
export const ordersWithoutDoc = (orders: OrderLike[], docs: Pick<Doc, "kind" | "order_id">[], kind: DocKind) => {
  const done = new Set(docs.filter((d) => d.kind === kind && d.order_id).map((d) => d.order_id));
  return orders.filter((o) => o.status !== "cancelled" && !done.has(o.id));
};

/** A document is printed as DUPLICATA once it has been printed at least once. */
export const isDuplicate = (d: Pick<Doc, "print_count">) => (d.print_count ?? 0) > 0;

/** Document lines of an order; a shipping fee becomes its own named line so it is counted in the total. */
export const orderToDocItems = (items: any, shipping: unknown = 0): DocItem[] => [
  ...(Array.isArray(items) ? items : []).map((i: any) => ({
    title: [i.title, ...Object.values(i.options ?? {})].filter(Boolean).join(" — "),
    qty: Number(i.qty) || 1, price: Number(i.price) || 0, product_id: i.product_id ?? null,
  })),
  ...(cleanShipping(shipping) ? [{ title: SHIPPING_LABEL, qty: 1, price: cleanShipping(shipping) }] : []),
];
