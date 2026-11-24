import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { safelyTrack } from "./shopTracking";
import { orderSelectionKey } from "./orderImage";

export type CartItem = {
  key: string;
  product_id: string;
  slug: string;
  title: string;
  image?: string;
  price: number;
  qty: number;
  options: Record<string, string>;
  fabric_color_index?: number;
};

type Ctx = {
  items: CartItem[];
  add: (i: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  total: number;
  count: number;
};

const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("cart");
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);
  const save = (next: CartItem[]) => {
    setItems(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };
  const add: Ctx["add"] = (i) => {
    const key = orderSelectionKey(i.product_id, i.options, i.fabric_color_index);
    const ex = items.find((x) => x.key === key);
    save(ex ? items.map((x) => (x.key === key ? { ...x, qty: x.qty + i.qty } : x)) : [...items, { ...i, key }]);
    safelyTrack("AddToCart", { content_ids: [i.product_id], content_type: "product", currency: "MAD", value: i.price * i.qty, num_items: i.qty, items: [{ item_id: i.product_id, item_name: i.title, price: i.price, quantity: i.qty }] });
  };
  const value: Ctx = {
    items,
    add,
    setQty: (key, qty) => save(items.map((x) => (x.key === key ? { ...x, qty: Math.max(1, qty) } : x))),
    remove: (key) => save(items.filter((x) => x.key !== key)),
    clear: () => save([]),
    total: items.reduce((s, x) => s + x.price * x.qty, 0),
    count: items.reduce((s, x) => s + x.qty, 0),
  };
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("CartProvider missing");
  return c;
}
