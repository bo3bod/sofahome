import { cleanup, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const cart = vi.hoisted(() => ({
  items: [] as any[],
  remove: vi.fn(),
  clear: vi.fn(),
  setQty: vi.fn(),
  add: vi.fn(),
  total: 0,
  count: 0,
}));

const products = vi.hoisted(() => ({ list: [] as any[] }));

vi.mock("@/lib/cart", () => ({ useCart: () => cart }));
vi.mock("@/lib/data", () => ({
  useSettings: () => ({ data: { theme: {} } }),
  useProducts: () => ({ data: products.list }),
  btnStyle: () => ({}),
}));
vi.mock("@/lib/orders.functions", () => ({ createOrder: vi.fn() }));
vi.mock("@/lib/shopTracking", () => ({ trackConfirmedPurchase: vi.fn() }));
vi.mock("@/components/site/SiteLayout", () => ({ SiteLayout: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/site/CustomerForm", () => ({ CustomerForm: () => <div /> }));
vi.mock("@/components/site/StoreImage", () => ({ StoreImage: () => <div /> }));
vi.mock("@/components/ui/button", () => ({
  Button: ({ asChild, children }: any) => (asChild ? <span>{children}</span> : <button type="button">{children}</button>),
}));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ to, hash, params, children }: any) => {
      let href = String(to);
      for (const [key, value] of Object.entries(params ?? {})) href = href.replace(`$${key}`, String(value));
      return <a href={href + (hash ? `#${hash}` : "")}>{children}</a>;
    },
    useNavigate: () => () => undefined,
  };
});

import { Route } from "@/routes/checkout";

const Checkout = Route.options.component as unknown as () => ReactElement;

const item = (key: string, title: string) => ({
  key,
  product_id: `p-${key}`,
  slug: `s-${key}`,
  title,
  price: 1000,
  qty: 1,
  options: {},
});

afterEach(() => {
  cleanup();
  cart.items = [];
  products.list = [];
  cart.remove.mockClear();
});

describe("Checkout return to product", () => {
  it("links every product row back to its own product page", () => {
    cart.items = [item("a", "Canapé Luna"), item("b", "Fauteuil Nina")];
    render(<Checkout />);
    const links = screen.getAllByRole("link", { name: "Retour au produit" });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "/product/s-a");
    expect(links[1]).toHaveAttribute("href", "/product/s-b");
  });

  it("keeps the return link when the order has only one product", () => {
    cart.items = [item("a", "Canapé Luna")];
    render(<Checkout />);
    expect(screen.getByRole("link", { name: "Retour au produit" })).toHaveAttribute("href", "/product/s-a");
  });

  it("opens the category of the product in the order", () => {
    products.list = [{ id: "p-a", category: "Canapés d'angle" }];
    cart.items = [item("a", "Canapé Luna")];
    render(<Checkout />);
    expect(screen.getByRole("link", { name: "Ajouter un produit" })).toHaveAttribute("href", "/category/Canapés d'angle");
  });

  it("uses the category of the last product added", () => {
    products.list = [{ id: "p-a", category: "Canapés" }, { id: "p-b", category: "Fauteuils" }];
    cart.items = [item("a", "Canapé Luna"), item("b", "Fauteuil Nina")];
    render(<Checkout />);
    expect(screen.getByRole("link", { name: "Ajouter un produit" })).toHaveAttribute("href", "/category/Fauteuils");
  });

  it("falls back to the products section when the product has no category", () => {
    products.list = [{ id: "p-a" }];
    cart.items = [item("a", "Canapé Luna")];
    render(<Checkout />);
    expect(screen.getByRole("link", { name: "Ajouter un produit" })).toHaveAttribute("href", "/#products");
  });
});
