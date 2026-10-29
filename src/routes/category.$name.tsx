import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { useProducts } from "@/lib/data";

export const Route = createFileRoute("/category/$name")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.name} — دار الفوتاي` },
      { name: "description", content: `تصفح منتجات تصنيف ${params.name}، الدفع عند الاستلام.` },
      { property: "og:title", content: `${params.name} — دار الفوتاي` },
      { property: "og:description", content: `منتجات ${params.name} بجودة عالية.` },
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
          <p className="text-muted-foreground">لا توجد منتجات في هذا التصنيف. <Link to="/" className="text-brand">الرجوع للرئيسية</Link></p>
        )}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>
    </SiteLayout>
  );
}
