import { StoreImage } from "@/components/site/StoreImage";
import { useMemo, useState } from "react";
import { Star, CheckCircle2, Search } from "lucide-react";
import { toast } from "sonner";
import { db, useReviews, useInvalidate } from "@/lib/data";
import { StarRow } from "./ProductCard";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const ago = (d: string) => {
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  if (days < 1) return "aujourd'hui";
  if (days < 30) return `il y a ${days} jour${days > 1 ? "s" : ""}`;
  if (days < 365) return `il y a ${Math.floor(days / 30)} mois`;
  const y = Math.floor(days / 365);
  return `il y a ${y} an${y > 1 ? "s" : ""}`;
};

function Bar({ v }: { v: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="grid w-32 grid-cols-5 gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-2.5 ${v >= n - 0.5 ? "bg-foreground" : "bg-muted-foreground/40"}`} />)}
      </div>
      <span className="text-xs tabular-nums">{v.toFixed(1)}</span>
    </div>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const { data: all = [] } = useReviews(productId);
  const reviews = all.filter((r) => r.approved);
  const [filter, setFilter] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [sort, setSort] = useState<"recent" | "high" | "low">("recent");
  const [form, setForm] = useState<number | null>(null);

  const n = reviews.length;
  const avg = n ? reviews.reduce((s, r) => s + r.rating, 0) / n : 0;
  const rec = n ? Math.round((reviews.filter((r) => r.recommend).length / n) * 100) : 0;
  const avgOf = (k: "quality" | "value") => { const xs = reviews.map((r) => r[k]).filter((x): x is number => x != null); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; };
  const q = avgOf("quality"), v = avgOf("value");

  const list = useMemo(() => {
    let l = reviews.filter((r) => (filter ? r.rating === filter : true) && (text ? `${r.title} ${r.body}`.toLowerCase().includes(text.toLowerCase()) : true));
    if (sort === "high") l = [...l].sort((a, b) => b.rating - a.rating);
    if (sort === "low") l = [...l].sort((a, b) => a.rating - b.rating);
    return l;
  }, [reviews, filter, text, sort]);

  return (
    <section id="avis" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12">
      <h2 className="font-display text-2xl font-bold">Avis clients</h2>
      <div className="mt-6 grid gap-8 border-b-2 border-foreground pb-6 md:grid-cols-3">
        <div>
          <div className="mb-1 text-sm font-bold">Répartition des notes</div>
          <div className="mb-3 text-xs text-muted-foreground">Cliquez sur une ligne pour filtrer.</div>
          {[5, 4, 3, 2, 1].map((s) => {
            const c = reviews.filter((r) => r.rating === s).length;
            return (
              <button key={s} onClick={() => setFilter(filter === s ? null : s)} className={`flex w-full items-center gap-3 py-0.5 text-sm ${filter === s ? "font-bold text-brand" : ""}`}>
                <span className="w-16 text-left">{s} étoile{s > 1 ? "s" : ""}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-brand" style={{ width: n ? `${(c / n) * 100}%` : 0 }} /></span>
                <span className="w-8 text-right tabular-nums">{c}</span>
              </button>
            );
          })}
        </div>
        <div>
          <div className="mb-2 text-sm font-bold">Note globale</div>
          <div className="flex items-center gap-3">
            <span className="font-display text-5xl font-light">{avg ? avg.toFixed(1) : "—"}</span>
            <div><StarRow rating={avg} /><div className="text-sm text-brand">{n} avis</div></div>
          </div>
          {n > 0 && <p className="mt-3 text-sm text-muted-foreground">{rec}% des clients recommandent ce produit</p>}
        </div>
        <div>
          <div className="mb-2 text-sm font-bold">Notez ce produit</div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} onClick={() => setForm(s)} aria-label={`${s} étoiles`} className="flex h-11 w-11 items-center justify-center rounded border-2 border-foreground transition hover:border-brand hover:text-brand">
                <Star className="h-5 w-5" strokeWidth={1.5} />
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Votre avis sera publié après vérification.</p>
        </div>
      </div>

      {(q != null || v != null) && (
        <div className="border-b bg-muted/50 py-5 text-center">
          <div className="mb-3 text-sm font-bold">Notes moyennes des clients</div>
          <div className="flex flex-wrap justify-center gap-10 text-left text-sm">
            {q != null && <div><div className="mb-1">Qualité du produit</div><Bar v={q} /></div>}
            {v != null && <div><div className="mb-1">Rapport qualité-prix</div><Bar v={v} /></div>}
          </div>
        </div>
      )}

      {n > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <Input placeholder="Rechercher dans les avis" value={text} onChange={(e) => setText(e.target.value)} className="pr-9" />
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-brand" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="h-10 rounded-md border bg-background px-3 text-sm">
            <option value="recent">Les plus récents</option>
            <option value="high">Meilleures notes</option>
            <option value="low">Notes les plus basses</option>
          </select>
          <span className="text-sm text-muted-foreground">{list.length} sur {n} avis</span>
        </div>
      )}

      <div className="mt-4 divide-y border-t">
        {list.map((r) => (
          <article key={r.id} className="grid gap-4 py-6 md:grid-cols-[180px_1fr_240px]">
            <div className="text-sm"><div className="font-bold">{r.name}</div>{r.city && <div className="text-muted-foreground">{r.city}</div>}</div>
            <div>
              <StarRow rating={r.rating} />
              {r.title && <h3 className="mt-1 font-bold">{r.title}</h3>}
              <div className="text-xs text-muted-foreground">{ago(r.created_at)}</div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{r.body}</p>
              {!!r.photos?.length && <div className="mt-2 flex flex-wrap gap-2">{r.photos.map((p, i) => <a key={i} href={p.url} target="_blank" rel="noreferrer"><StoreImage thumbnail src={p.url} alt="" loading="lazy" className="h-20 w-20 rounded object-cover" /></a>)}</div>}
              {r.recommend && <p className="mt-3 flex items-center gap-1.5 text-sm"><CheckCircle2 className="h-4 w-4 text-brand" /> Oui, je recommande ce produit.</p>}
            </div>
            {(r.quality != null || r.value != null) && (
              <div className="h-fit space-y-2 bg-muted/50 p-4 text-sm">
                {r.quality != null && <div><div>Qualité du produit</div><Bar v={r.quality} /></div>}
                {r.value != null && <div><div>Rapport qualité-prix</div><Bar v={r.value} /></div>}
              </div>
            )}
          </article>
        ))}
        {!n && <p className="py-8 text-center text-sm text-muted-foreground">Aucun avis pour le moment. Soyez le premier à donner votre avis !</p>}
      </div>

      <ReviewForm productId={productId} initial={form} onClose={() => setForm(null)} />
    </section>
  );
}

function Pick({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div>
      <div className="mb-1 text-sm font-bold">{label}</div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((s) => (
          <button type="button" key={s} onClick={() => onChange(s)} aria-label={`${s}`}><Star className={`h-7 w-7 text-brand ${value >= s ? "fill-current" : ""}`} strokeWidth={1.5} /></button>
        ))}
      </div>
    </div>
  );
}

function ReviewForm({ productId, initial, onClose }: { productId: string; initial: number | null; onClose: () => void }) {
  const [f, setF] = useState({ rating: 5, quality: 5, value: 5, name: "", city: "", title: "", body: "", recommend: true });
  const [busy, setBusy] = useState(false);
  const inv = useInvalidate();
  const open = initial != null;
  const [lastInit, setLastInit] = useState<number | null>(null);
  if (open && initial !== lastInit) { setLastInit(initial); setF((x) => ({ ...x, rating: initial! })); }
  if (!open && lastInit != null) setLastInit(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !f.body.trim()) return toast.error("Nom et avis requis");
    setBusy(true);
    const { error } = await db.from("reviews").insert({ product_id: productId, ...f, name: f.name.trim().slice(0, 80), city: f.city.trim().slice(0, 80), title: f.title.trim().slice(0, 150), body: f.body.trim().slice(0, 2000), approved: false });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Merci ! Votre avis sera publié après vérification.");
    inv("reviews");
    setF({ rating: 5, quality: 5, value: 5, name: "", city: "", title: "", body: "", recommend: true });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Donner votre avis</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Pick label="Note globale" value={f.rating} onChange={(rating) => setF({ ...f, rating })} />
          <div className="grid grid-cols-2 gap-4">
            <Pick label="Qualité" value={f.quality} onChange={(quality) => setF({ ...f, quality })} />
            <Pick label="Rapport qualité-prix" value={f.value} onChange={(value) => setF({ ...f, value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Votre nom *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} />
            <Input placeholder="Ville" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} maxLength={80} />
          </div>
          <Input placeholder="Titre de votre avis" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={150} />
          <Textarea rows={5} placeholder="Votre avis *" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} maxLength={2000} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.recommend} onChange={(e) => setF({ ...f, recommend: e.target.checked })} className="accent-[var(--color-brand)]" /> Je recommande ce produit</label>
          <button disabled={busy} className="w-full rounded-xl bg-brand py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "Envoi..." : "Publier mon avis"}</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
