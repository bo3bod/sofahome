import { StoreImage } from "@/components/site/StoreImage";
import { useMemo, useRef, useState } from "react";
import { Star, CheckCircle2, Search, Camera, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { MAX_REVIEW_PHOTOS, prepareReviewPhoto } from "@/lib/reviewPhotos";
import { uploadReviewPhotos } from "@/lib/reviewPhotos.functions";
import { Button } from "@/components/ui/button";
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

      <div className="mt-6 grid grid-cols-1 items-stretch auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-4">
        {list.map((r) => (
          <article key={r.id} aria-label={`Avis de ${r.name}`} className="flex h-full min-w-0 flex-col gap-2.5 rounded-2xl border bg-card p-3.5 text-card-foreground shadow-review">
            <div className="flex items-start justify-between gap-3 text-sm"><div className="min-w-0 break-words font-bold">{r.name}</div>{r.city && <div className="min-w-0 break-words text-right text-xs text-muted-foreground">{r.city}</div>}</div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StarRow rating={r.rating} />
              <time dateTime={r.created_at} className="text-xs text-muted-foreground">{ago(r.created_at)}</time>
            </div>
            <div className="min-w-0 flex-1">
              {r.title && <h3 className="line-clamp-1 break-words text-sm font-bold">{r.title}</h3>}
              <p className="mt-1 line-clamp-4 min-h-[5.5em] whitespace-pre-line break-words text-[13px] leading-relaxed">{r.body}</p>
              {!!r.photos?.length && <div className="mt-3 flex flex-wrap gap-1.5">{r.photos.map((p, i) => <a key={i} href={p.url} target="_blank" rel="noreferrer" className="h-14 w-14 shrink-0 overflow-hidden rounded-md border" aria-label={`Photo ${i + 1} de l’avis de ${r.name}`}><StoreImage thumbnail src={p.url} alt={`Photo ${i + 1} partagée par ${r.name}`} loading="lazy" className="h-full w-full object-cover" /></a>)}</div>}
              {r.recommend && <p className="mt-3 flex items-center gap-1.5 text-sm"><CheckCircle2 className="h-4 w-4 text-brand" /> Oui, je recommande ce produit.</p>}
            </div>
            {(r.quality != null || r.value != null) && (
              <div className="mt-auto space-y-2 border-t pt-3 text-xs text-muted-foreground">
                {r.quality != null && <div><div>Qualité du produit</div><Bar v={r.quality} /></div>}
                {r.value != null && <div><div>Rapport qualité-prix</div><Bar v={r.value} /></div>}
              </div>
            )}
          </article>
        ))}
        {!n && <p className="col-span-full py-8 text-center text-sm text-muted-foreground">Aucun avis pour le moment. Soyez le premier à donner votre avis !</p>}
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
  const [preparing, setPreparing] = useState(false);
  const [photos, setPhotos] = useState<Awaited<ReturnType<typeof prepareReviewPhoto>>[]>([]);
  const photoInput = useRef<HTMLInputElement>(null);
  const uploadPhotos = useServerFn(uploadReviewPhotos);
  const inv = useInvalidate();
  const open = initial != null;
  const [lastInit, setLastInit] = useState<number | null>(null);
  if (initial != null && initial !== lastInit) { setLastInit(initial); setF((x) => ({ ...x, rating: initial })); }
  if (!open && lastInit != null) setLastInit(null);

  const addPhotos = async (files: FileList | null) => {
    if (!files || preparing || busy) return;
    setPreparing(true);
    const selected = Array.from(files);
    if (photos.length + selected.length > MAX_REVIEW_PHOTOS) toast.error("Vous pouvez ajouter jusqu’à 4 photos.");
    const added: Awaited<ReturnType<typeof prepareReviewPhoto>>[] = [];
    for (const file of selected.slice(0, MAX_REVIEW_PHOTOS - photos.length)) {
      try { added.push(await prepareReviewPhoto(file)); }
      catch (error) { toast.error(error instanceof Error ? error.message : "Image non prise en charge"); }
    }
    setPhotos((previous) => [...previous, ...added]);
    setPreparing(false);
    if (photoInput.current) photoInput.current.value = "";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !f.body.trim()) return toast.error("Nom et avis requis");
    setBusy(true);
    try {
    const uploaded = photos.length ? await uploadPhotos({ data: { product_id: productId, photos: photos.map(({ data, type }) => ({ data, type })) } }) : [];
    const { error } = await db.from("reviews").insert({ product_id: productId, ...f, name: f.name.trim().slice(0, 80), city: f.city.trim().slice(0, 80), title: f.title.trim().slice(0, 150), body: f.body.trim().slice(0, 2000), photos: uploaded, approved: false });
    if (error) throw error;
    toast.success("Merci ! Votre avis sera publié après vérification.");
    inv("reviews");
    setF({ rating: 5, quality: 5, value: 5, name: "", city: "", title: "", body: "", recommend: true });
    setPhotos([]);
    onClose();
    } catch { toast.error("Impossible d’envoyer votre avis. Vos photos sont conservées pour réessayer."); }
    finally { setBusy(false); }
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
          <div className="space-y-3">
            <div className="text-sm font-semibold">Photos de votre produit <span className="font-normal text-muted-foreground">({photos.length}/{MAX_REVIEW_PHOTOS})</span></div>
            <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple className="hidden" aria-label="Ajouter des photos à votre avis" onChange={(e) => void addPhotos(e.target.files)} />
            <div className="flex flex-wrap gap-3">
              {photos.map((photo, index) => (
                <div key={index} className="relative">
                  <img src={photo.preview} alt={`Photo sélectionnée ${index + 1}`} className="h-20 w-20 rounded border object-cover" />
                  <Button type="button" size="icon" variant="secondary" disabled={busy || preparing} onClick={() => setPhotos((previous) => previous.filter((_, i) => i !== index))} aria-label={`Retirer la photo ${index + 1}`} className="absolute -right-2 -top-2 h-6 w-6 rounded-full"><X /></Button>
                </div>
              ))}
            </div>
            {photos.length < MAX_REVIEW_PHOTOS && <Button type="button" variant="outline" disabled={busy || preparing} onClick={() => photoInput.current?.click()}><Camera /> {preparing ? "Préparation…" : "Ajouter des photos"}</Button>}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.recommend} onChange={(e) => setF({ ...f, recommend: e.target.checked })} className="accent-[var(--color-brand)]" /> Je recommande ce produit</label>
          <Button type="submit" disabled={busy || preparing} className="h-12 w-full bg-brand font-bold text-primary-foreground hover:bg-brand/90">{busy ? "Envoi..." : "Publier mon avis"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
