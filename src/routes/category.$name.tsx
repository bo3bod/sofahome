import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard, needsInsetImage } from "@/components/site/ProductCard";
import { useProducts } from "@/lib/data";

export const Route = createFileRoute("/category/$name")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.name} — SOFAHOME` },
      { name: "description", content: `Parcourir les produits de la catégorie ${params.name}, paiement à la livraison.` },
      { property: "og:title", content: `${params.name} — SOFAHOME` },
      { property: "og:description", content: `Produits ${params.name} de haute qualité.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { name } = Route.useParams();
  const { data: products } = useProducts();
  const list = (products ?? []).filter((p) => p.active && (p as any).category === name);
  return (
    <SiteLayout popup={false}>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="mb-8 font-display text-3xl font-bold">{name}</h1>
        {products && list.length === 0 && (
          <p className="text-muted-foreground">Aucun produit dans cette catégorie. <Link to="/" className="text-brand">Retour à l'accueil</Link></p>
        )}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.id} p={p} insetPrimaryImage={needsInsetImage(p)} />)}
        </div>
      </section>
    </SiteLayout>
  );
}
