import { useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { CheckCircle2, ChevronLeft, ChevronRight, Headphones, House, ShieldCheck, Star, Truck } from "lucide-react";
import { useReviews, useSettings, type Product } from "@/lib/data";
import { approvedHomeReviews, homeReviewStatistics } from "@/lib/homeReviews";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { HomeReviewCard, ReviewStars } from "./HomeReviewCard";
import { ReviewPhotoLightbox, type ReviewPhotoSelection } from "./ReviewPhotoLightbox";
import { StoreImage } from "./StoreImage";

export function HomeReviews({ title, products }: { title: string; products: Product[] }) {
  const { data: reviews = [], isPending, isError } = useReviews();
  const { data: settings } = useSettings();
  const rows = approvedHomeReviews(reviews, products);
  const stats = homeReviewStatistics(reviews);
  const autoScroll = useMemo(() => AutoScroll({ speed: 0.55, startDelay: 1500, stopOnInteraction: false, stopOnMouseEnter: true, breakpoints: { "(min-width: 768px)": { active: false }, "(prefers-reduced-motion: reduce)": { active: false } } }), []);
  const [viewportRef, carousel] = useEmblaCarousel({ align: "start", loop: true }, [autoScroll]);
  const [selected, setSelected] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);
  const [allOpen, setAllOpen] = useState(false);
  const [photo, setPhoto] = useState<ReviewPhotoSelection>(null);
  const loopRows = rows.length > 1 && rows.length < 6 ? [...rows, ...rows, ...rows] : rows;

  useEffect(() => {
    if (!carousel) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => { if (mobile.matches && !reduced.matches && !allOpen && !photo) autoScroll.play(); else autoScroll.stop(); };
    const sync = () => { setSelected(carousel.selectedScrollSnap() % Math.max(rows.length, 1)); setSnaps(carousel.scrollSnapList()); };
    const reInit = () => { sync(); motion(); };
    reInit();
    carousel.on("select", sync).on("reInit", reInit);
    mobile.addEventListener("change", motion); reduced.addEventListener("change", motion);
    return () => { carousel.off("select", sync).off("reInit", reInit); mobile.removeEventListener("change", motion); reduced.removeEventListener("change", motion); };
  }, [carousel, autoScroll, rows.length, allOpen, photo]);

  return <section aria-label={title || "Avis de nos clients"} className="bg-background font-reviews text-foreground">
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <header className="mb-7 text-center">
        <div className="mb-4 flex items-center justify-center gap-2">{settings?.logo_url ? <StoreImage src={settings.logo_url} alt={settings.store_name} className="h-12 max-w-60 object-contain" /> : <><House className="h-9 w-9 text-brand" strokeWidth={2.5} /><span className="text-2xl font-bold">{settings?.store_name || "SOFAHOME"}</span></>}</div>
        <h2 className="font-reviews text-3xl font-bold md:text-4xl">{!title || title === "Avis clients" ? "Avis de nos clients" : title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">Découvrez ce que nos clients pensent de nos produits et services</p>
      </header>
      {isPending ? <div className="grid gap-4 md:grid-cols-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-80 rounded-[20px]" />)}</div> : isError ? <p role="alert" className="text-center text-muted-foreground">Les avis sont momentanément indisponibles.</p> : !rows.length ? <p className="text-center text-muted-foreground">Aucun avis publié pour le moment.</p> : <>
        <div className="mb-6 grid gap-6 rounded-[20px] border px-5 py-6 md:grid-cols-[1fr_1.1fr] lg:grid-cols-[1fr_1.1fr_1fr] lg:gap-0">
          <div className="flex flex-col items-center justify-center lg:border-r lg:px-5"><div className="mb-2 flex items-baseline gap-1 font-bold"><span className="text-5xl tabular-nums">{stats.average?.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) ?? "—"}</span><span className="text-2xl">/5</span></div><ReviewStars rating={stats.average ?? 0} large /><p className="mt-3 flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-review-verified" />Basé sur {stats.count} avis publiés</p>{stats.verifiedCount > 0 && <p className="mt-1 text-xs text-muted-foreground">{stats.verifiedCount} achat{stats.verifiedCount > 1 ? "s" : ""} vérifié{stats.verifiedCount > 1 ? "s" : ""}</p>}</div>
          <div className="flex flex-col justify-center gap-2 lg:border-r lg:px-7">{stats.distribution.map((row) => <div key={row.rating} className="grid grid-cols-[auto_1fr_2.5rem] items-center gap-3 text-xs"><span className="flex items-center gap-1 font-bold">{row.rating}<Star className="h-3.5 w-3.5 fill-current text-review-gold" /></span><progress max={100} value={row.percent} aria-label={`${row.rating} étoiles : ${row.count} avis`} className="review-distribution h-2 w-full overflow-hidden rounded-full" /><span className="text-right tabular-nums">{row.percent}%</span></div>)}</div>
          <div className="grid gap-4 border-t pt-5 md:col-span-2 md:grid-cols-3 lg:col-span-1 lg:grid-cols-1 lg:border-0 lg:py-0 lg:pl-7">{[{ Icon: Truck, title: "Livraison rapide", text: "Partout au Maroc" }, { Icon: ShieldCheck, title: "Paiement à la livraison", text: "Sécurisé et sans risque" }, { Icon: Headphones, title: "Service client réactif", text: "À votre écoute" }].map(({ Icon, title: label, text }) => <div key={label} className="flex min-w-0 items-center gap-3"><Icon className="h-7 w-7 shrink-0 text-brand" strokeWidth={1.7} /><div className="min-w-0"><p className="text-xs font-bold">{label}</p><p className="mt-1 text-xs text-muted-foreground">{text}</p></div></div>)}</div>
        </div>
        <div className="relative">
          <div ref={viewportRef} className="overflow-hidden py-2" role="region" aria-label="Carrousel des avis clients" aria-roledescription="carrousel"><div className="flex items-stretch gap-4">{loopRows.map(({ review, product }, i) => <div key={`${review.id}-${i}`} className="min-w-0 shrink-0 basis-[94%] md:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"><HomeReviewCard review={review} product={product} onPhoto={(review, index) => setPhoto({ review, index })} /></div>)}</div></div>
          {rows.length > 1 && <><Button variant="outline" size="icon" className="absolute -left-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-card shadow-review md:-left-5" aria-label="Avis précédent" onClick={() => carousel?.scrollPrev()}><ChevronLeft /></Button><Button variant="outline" size="icon" className="absolute -right-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-card shadow-review md:-right-5" aria-label="Avis suivant" onClick={() => carousel?.scrollNext()}><ChevronRight /></Button></>}
        </div>
        {rows.length > 1 && <div className="mt-3 flex flex-wrap justify-center" aria-label="Navigation des avis">{rows.map(({ review }, index) => <Button key={review.id} variant="ghost" size="icon" className="h-8 w-7 rounded-full" aria-label={`Afficher l’avis ${index + 1}`} aria-current={selected === index ? "true" : undefined} onClick={() => carousel?.scrollTo(Math.min(index, snaps.length - 1))}><span className={`h-2.5 w-2.5 rounded-full ${selected === index ? "bg-brand" : "bg-muted-foreground/30"}`} /></Button>)}</div>}
        <div className="mt-4 text-center"><Button className="h-12 max-w-full rounded-full bg-brand px-7 text-sm font-bold text-primary-foreground hover:bg-brand/90" onClick={() => setAllOpen(true)}>Voir tous les avis ({stats.count.toLocaleString("fr-FR")}) →</Button></div>
      </>}
    </div>
    <Dialog open={allOpen} onOpenChange={setAllOpen}><DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-6xl overflow-y-auto rounded-[20px] pt-10 font-reviews"><DialogTitle className="tracking-normal">Tous les avis de nos clients ({stats.count})</DialogTitle><DialogDescription>Les avis publiés de nos clients SOFAHOME.</DialogDescription><div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">{rows.map(({ review, product }) => <HomeReviewCard key={review.id} review={review} product={product} onPhoto={(review, index) => setPhoto({ review, index })} />)}</div></DialogContent></Dialog>
    <ReviewPhotoLightbox selection={photo} onChange={setPhoto} />
  </section>;
}
