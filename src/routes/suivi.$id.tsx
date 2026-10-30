import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Check, ClipboardList, Hammer, Package, Truck, Home, Star, Camera, X, Clock } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { InstallButton } from "@/components/site/InstallButton";
import { getTracking, submitOrderReview } from "@/lib/tracking.functions";
import { TRACK_STEPS, stepIndex } from "@/lib/tracking";
import { orderNo } from "@/lib/pricing";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/suivi/$id")({
  head: () => ({
    meta: [
      { title: "Suivi de commande — SOFAHOME" },
      { name: "description", content: "Suivez les étapes de votre commande SOFAHOME en temps réel." },
      { property: "og:title", content: "Suivi de commande — SOFAHOME" },
      { property: "og:description", content: "Suivez votre commande en temps réel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Tracking,
});

const ICONS = [ClipboardList, Hammer, Package, Truck, Home];

export function rememberOrder(id: string) {
  try { const l: string[] = JSON.parse(localStorage.getItem("sofa:orders") || "[]"); localStorage.setItem("sofa:orders", JSON.stringify([id, ...l.filter((x) => x !== id)].slice(0, 10))); } catch { /* */ }
}

function Tracking() {
  const { id } = Route.useParams();
  const { data: t, error, isLoading } = useQuery({ queryKey: ["tracking", id], queryFn: () => getTracking({ data: { id } }), refetchInterval: 60_000, refetchOnWindowFocus: true });
  const last = useRef<string | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { rememberOrder(id); const i = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(i); }, [id]);
  useEffect(() => {
    if (!t) return;
    if (last.current && last.current !== t.status && "Notification" in window && Notification.permission === "granted") {
      const step = TRACK_STEPS.find((s) => s.key === t.status);
      try { new Notification("Votre commande avance !", { body: `#${orderNo(t.id)} — ${step?.label ?? t.status}`, icon: "/icons/icon-192.png" }); } catch { /* */ }
    }
    last.current = t.status;
  }, [t]);

  if (isLoading) return <SiteLayout popup={false}><div className="py-32 text-center text-muted-foreground">Chargement…</div></SiteLayout>;
  if (error || !t) return <SiteLayout popup={false}><div className="py-32 text-center"><p className="text-muted-foreground">Commande introuvable.</p><Link to="/" className="mt-4 inline-block font-bold text-brand">Retour à la boutique</Link></div></SiteLayout>;

  const cur = stepIndex(t.status);
  const cancelled = t.status === "cancelled";
  const reviewOpen = t.reviewOpensAt != null && now >= t.reviewOpensAt;
  const toReview = t.items.filter((i) => !t.reviewed.includes(i.product_id));

  return (
    <SiteLayout popup={false}>
      <div className="mx-auto max-w-2xl px-4 py-12 animate-fade-up">
        <p className="text-sm text-muted-foreground">Bonjour {t.firstName},</p>
        <h1 className="font-display text-3xl font-bold">Suivi de ma commande</h1>
        <p className="mt-1 text-sm">N° <b dir="ltr">#{orderNo(t.id)}</b> · {new Date(t.created_at).toLocaleDateString("fr-FR")} · <span className="font-bold text-price">{t.total.toLocaleString("fr-FR")} DH</span></p>

        {cancelled ? (
          <div className="mt-8 rounded-xl border-2 border-foreground p-6 text-center font-bold">Cette commande a été annulée.</div>
        ) : (
          <ol className="relative mt-8 space-y-0 border-l-2 border-muted pl-0">
            {TRACK_STEPS.map((s, i) => {
              const Icon = ICONS[i]; const done = i <= cur; const active = i === cur;
              return (
                <li key={s.key} className="relative flex items-center gap-4 pb-7 pl-8 last:pb-0">
                  <span className={`absolute -left-[19px] flex h-9 w-9 items-center justify-center rounded-full border-2 ${done ? "border-brand bg-brand text-primary-foreground" : "border-muted bg-background text-muted-foreground"} ${active ? "ring-4 ring-brand/25" : ""}`}>
                    {done && !active ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <span className={`${done ? "font-bold" : "text-muted-foreground"} ${active ? "text-brand" : ""}`}>{s.label}</span>
                  {active && <span className="rounded-full bg-header px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-header-foreground">Étape actuelle</span>}
                </li>
              );
            })}
          </ol>
        )}

        <div className="mt-8"><InstallButton /></div>
        <p className="mt-2 text-center text-xs text-muted-foreground">Paiement à la livraison · Cette page se met à jour automatiquement.</p>

        {t.status === "delivered" && (
          <section className="mt-10 border-t-2 border-foreground pt-6">
            <h2 className="font-display text-2xl font-bold">Votre avis compte</h2>
            {!reviewOpen ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><Clock className="h-4 w-4 text-brand" /> Vous pourrez noter vos produits à partir de {new Date(t.reviewOpensAt!).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.</p>
            ) : toReview.length ? (
              <div className="mt-4 space-y-6">{toReview.map((i) => <ReviewBox key={i.product_id} orderId={t.id} item={i} />)}</div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Merci ! Vos avis seront publiés après vérification.</p>
            )}
          </section>
        )}
      </div>
    </SiteLayout>
  );
}

function Stars({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div>
      <div className="mb-1 text-sm font-bold">{label}</div>
      <div className="flex gap-1">{[1, 2, 3, 4, 5].map((s) => <button type="button" key={s} onClick={() => onChange(s)} aria-label={`${s}`}><Star className={`h-7 w-7 text-brand ${value >= s ? "fill-current" : ""}`} strokeWidth={1.5} /></button>)}</div>
    </div>
  );
}

async function shrink(file: File): Promise<{ data: string; type: string; preview: string }> {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const url = c.toDataURL("image/jpeg", 0.82);
  return { data: url.split(",")[1], type: "image/jpeg", preview: url };
}

function ReviewBox({ orderId, item }: { orderId: string; item: { product_id: string; title: string; image: string | null } }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ rating: 5, quality: 5, value: 5, title: "", body: "", recommend: true });
  const [photos, setPhotos] = useState<{ data: string; type: string; preview: string }[]>([]);
  const [busy, setBusy] = useState(false);

  const add = async (files: FileList | null) => {
    if (!files) return;
    const out = [...photos];
    for (const file of Array.from(files).slice(0, 4 - out.length)) { try { out.push(await shrink(file)); } catch { toast.error("Image non prise en charge"); } }
    setPhotos(out);
  };
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.body.trim()) return toast.error("Écrivez votre avis");
    setBusy(true);
    try {
      await submitOrderReview({ data: { order_id: orderId, product_id: item.product_id, ...f, photos: photos.map(({ data, type }) => ({ data, type })) } });
      toast.success("Merci ! Votre avis sera publié après vérification.");
      qc.invalidateQueries({ queryKey: ["tracking", orderId] });
    } catch (err: any) { toast.error(err?.message ?? "Erreur"); }
    setBusy(false);
  };

  return (
    <form onSubmit={send} className="space-y-4 rounded-xl border-2 border-foreground p-4">
      <div className="flex items-center gap-3">
        {item.image && <img src={item.image} alt="" className="h-14 w-14 rounded object-cover" />}
        <div className="font-bold">{item.title}</div>
      </div>
      <Stars label="Note globale" value={f.rating} onChange={(rating) => setF({ ...f, rating })} />
      <div className="grid grid-cols-2 gap-4">
        <Stars label="Qualité" value={f.quality} onChange={(quality) => setF({ ...f, quality })} />
        <Stars label="Rapport qualité-prix" value={f.value} onChange={(value) => setF({ ...f, value })} />
      </div>
      <Input placeholder="Titre de votre avis" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={150} />
      <Textarea rows={4} placeholder="Votre avis *" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} maxLength={2000} />
      <div className="flex flex-wrap gap-2">
        {photos.map((p, i) => (
          <div key={i} className="relative"><img src={p.preview} alt="" className="h-20 w-20 rounded object-cover" />
            <button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 rounded-full bg-brand p-1 text-primary-foreground" aria-label="Retirer"><X className="h-3 w-3" /></button></div>
        ))}
        {photos.length < 4 && (
          <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-foreground text-xs hover:border-brand hover:text-brand">
            <Camera className="h-5 w-5" /> Photos
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => add(e.target.files)} />
          </label>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.recommend} onChange={(e) => setF({ ...f, recommend: e.target.checked })} className="accent-[var(--color-brand)]" /> Je recommande ce produit</label>
      <button disabled={busy} className="w-full rounded-xl bg-brand py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "Envoi..." : "Publier mon avis"}</button>
    </form>
  );
}
