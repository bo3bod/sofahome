import { Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { formatMAD } from "@/lib/pricing";
import { btnStyle } from "@/lib/data";
import { StoreImage } from "@/components/site/StoreImage";

export function CartDrawer({ open, onOpenChange, settings }: { open: boolean; onOpenChange: (o: boolean) => void; settings: any }) {
  const cart = useCart();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-[88vw] max-w-sm flex-col gap-0 p-0">
        <SheetHeader className="border-b p-4 text-left">
          <SheetTitle>Votre panier ({cart.count})</SheetTitle>
          <SheetDescription className="sr-only">Articles ajoutés au panier</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {cart.items.length === 0 && <p className="text-sm text-muted-foreground">Votre panier est vide.</p>}
          {cart.items.map((it) => (
            <div key={it.key} className="flex gap-3 border-b pb-3">
              {it.image && <StoreImage src={it.image} thumbnail alt={it.title} className="h-16 w-16 shrink-0 rounded-md object-cover" />}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{it.title}</div>
                {Object.values(it.options).filter(Boolean).length > 0 && (
                  <div className="truncate text-xs text-muted-foreground">{Object.values(it.options).filter(Boolean).join(" · ")}</div>
                )}
                <div className="mt-1 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-lg border text-sm">
                    <button className="px-2.5 py-1" onClick={() => cart.setQty(it.key, it.qty - 1)}>−</button>
                    <span className="w-6 text-center tabular-nums">{it.qty}</span>
                    <button className="px-2.5 py-1" onClick={() => cart.setQty(it.key, it.qty + 1)}>+</button>
                  </div>
                  <span className="text-sm font-bold text-price">{formatMAD(it.price * it.qty)}</span>
                </div>
              </div>
              <button aria-label="Retirer" onClick={() => cart.remove(it.key)} className="self-start p-1 text-muted-foreground hover:text-brand"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        {cart.items.length > 0 && (
          <div className="space-y-2 border-t p-4">
            <div className="flex justify-between font-bold"><span>Total</span><span className="text-price">{formatMAD(cart.total)}</span></div>
            <Link to="/checkout" onClick={() => onOpenChange(false)} className="block w-full rounded-xl py-3 text-center font-bold" style={btnStyle(settings, "order")}>Commander</Link>
            <button onClick={() => onOpenChange(false)} className="w-full rounded-xl border py-3 text-sm font-semibold">Continuer mes achats</button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
