import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { useProducts } from "@/lib/data";
import { useFavorites } from "@/lib/favorites";

export const Route = createFileRoute("/favoris")({
  head: () => ({
    meta: [
      { title: "Mes favoris — SOFAMAROC" },
      { name: "description", content: "Retrouvez les canapés et fauteuils que vous avez aimés." },
      { property: "og:title", content: "Mes favoris — SOFAMAROC" },
      { property: "og:description", content: "Vos produits préférés SOFAMAROC." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Favs,
});

function Favs() {
  const { data: products = [] } = useProducts();
  const { ids } = useFavorites();
  const list = products.filter((p) => p.active && ids.includes(p.id));
  return (
    <SiteLayout popup={false}>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold"><Heart className="h-7 w-7 text-brand" strokeWidth={1.5} /> Mes favoris</h1>
        {list.length ? (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <p className="py-20 text-center text-muted-foreground">Aucun favori. Touchez le cœur sur un produit pour le garder ici. <Link to="/" className="text-brand">Voir les produits</Link></p>
        )}
      </div>
    </SiteLayout>
  );
}
