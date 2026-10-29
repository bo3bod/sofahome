import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionView } from "@/components/site/Sections";
import { useProducts, useSections, useSliders } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "دار الفوتاي — أرائك وفوتايات فاخرة بالمغرب" },
      { name: "description", content: "اكتشف تشكيلة الأرائك والفوتايات الفاخرة، شاهدها في بيتك بالكاميرا، والدفع عند الاستلام." },
      { property: "og:title", content: "دار الفوتاي — أرائك وفوتايات فاخرة" },
      { property: "og:description", content: "أرائك وفوتايات بجودة عالية، توصيل لجميع المدن والدفع عند الاستلام." },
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
  const loading = !sections || !sliders || !products;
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
        sections.filter((s) => s.active).map((s) => <SectionView key={s.id} s={s} sliders={sliders} products={products} />)
      )}
    </SiteLayout>
  );
}
