import { MapPin, Star, Navigation } from "lucide-react";
import type { Settings } from "@/lib/data";

/** Emplacement du magasin + avis Google, affiché seulement si l'admin l'a rempli. */
export function StoreMap({ s }: { s?: Settings }) {
  if (!s?.maps_query) return null;
  const q = encodeURIComponent(s.maps_query);
  return (
    <section className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-[1fr_1.4fr] md:items-center">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-brand">Notre showroom</div>
          <h2 className="font-display text-3xl font-bold">Venez nous rendre visite</h2>
          {s.store_address && <p className="mt-4 flex items-start gap-2 text-muted-foreground"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" strokeWidth={1.5} /> {s.store_address}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-header px-5 py-3 text-sm font-bold text-header-foreground hover:opacity-90">
              <Navigation className="h-4 w-4" strokeWidth={1.75} /> Itinéraire
            </a>
            {s.google_review_url && (
              <a href={s.google_review_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-primary-foreground hover:opacity-90">
                <Star className="h-4 w-4 fill-current" strokeWidth={1.5} /> Évaluez-nous sur Google
              </a>
            )}
          </div>
        </div>
        <iframe title="Emplacement du magasin" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-2xl border md:h-80" src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`} />
      </div>
    </section>
  );
}
