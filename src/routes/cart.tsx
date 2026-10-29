import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useCart } from "@/lib/cart";
import { formatMAD } from "@/lib/pricing";
import { useSettings, btnStyle } from "@/lib/data";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "سلة المشتريات — دار الفوتاي" },
      { name: "description", content: "راجع المنتجات في سلتك وأكد طلبك." },
      { property: "og:title", content: "سلة المشتريات — دار الفوتاي" },
      { property: "og:description", content: "راجع سلتك وأكد طلبك، الدفع عند الاستلام." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const c = useCart();
  const { data: s } = useSettings();
  return (
    <SiteLayout popup={false}>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-display text-3xl font-bold">السلة</h1>
        {c.items.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">السلة فارغة. <Link to="/" className="text-brand">تسوق الآن</Link></div>
        ) : (
          <>
            <div className="mt-6 divide-y rounded-2xl border">
              {c.items.map((i) => (
                <div key={i.key} className="flex gap-4 p-4">
                  {i.image && <img src={i.image} alt="" className="h-20 w-20 rounded-lg object-cover" />}
                  <div className="flex-1">
                    <div className="font-bold">{i.title}</div>
                    <div className="text-xs text-muted-foreground">{Object.entries(i.options).map(([k, v]) => `${k}: ${v}`).join(" · ")}</div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center rounded-lg border text-sm">
                        <button className="px-3 py-1" onClick={() => c.setQty(i.key, i.qty - 1)}>−</button>
                        <span className="w-6 text-center">{i.qty}</span>
                        <button className="px-3 py-1" onClick={() => c.setQty(i.key, i.qty + 1)}>+</button>
                      </div>
                      <button onClick={() => c.remove(i.key)} className="text-muted-foreground hover:text-destructive" aria-label="حذف"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <div className="font-bold text-price">{formatMAD(i.price * i.qty)}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between rounded-2xl bg-muted p-5">
              <span className="font-bold">المجموع</span>
              <span className="text-2xl font-extrabold text-price">{formatMAD(c.total)}</span>
            </div>
            <Link to="/checkout" className="mt-4 block rounded-xl py-4 text-center font-bold" style={btnStyle(s, "checkout")}>إتمام الطلب</Link>
          </>
        )}
      </div>
    </SiteLayout>
  );
}
