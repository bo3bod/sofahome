import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionView } from "@/components/site/Sections";
import { useProducts, useSections, useSliders } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOFAHOME — Canapés et fauteuils de luxe au Maroc" },
      { name: "description", content: "Découvrez notre collection de canapés et fauteuils de luxe, visualisez-les chez vous avec la caméra, paiement à la livraison." },
      { property: "og:title", content: "SOFAHOME — Canapés et fauteuils de luxe" },
      { property: "og:description", content: "Canapés et fauteuils de haute qualité, livraison dans toutes les villes et paiement à la livraison." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: sections } = useSections();
  const { data: sliders } = useSliders();
  const { data: products } = useProducts();
  const loading = !sections;
  const activeSections = sections?.filter((s) => s.active) ?? [];
  const firstSlider = activeSections.findIndex((s) => s.type === "slider");
  return (
    <SiteLayout>
      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-[420px] w-full rounded-none" />
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
          </div>
        </div>
      ) : (
        activeSections.map((s, index) => {
          if ((s.type === "slider" && !sliders) || ((s.type === "products" || s.type === "categories" || s.type === "reviews") && !products)) {
            return <Skeleton key={s.id} className="h-[420px] w-full rounded-none" />;
          }
          return <SectionView key={s.id} s={s} sliders={sliders ?? []} products={products ?? []} priority={index === 0} tall={index === firstSlider} />;
        })
      )}
    </SiteLayout>
  );
}
