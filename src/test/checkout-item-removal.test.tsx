import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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

vi.mock("@/lib/cart", () => ({ useCart: () => cart }));
vi.mock("@/lib/data", () => ({
  useSettings: () => ({ data: { theme: {} } }),
  useProducts: () => ({ data: [] }),
  btnStyle: () => ({}),
}));
vi.mock("@/lib/orders.functions", () => ({ createOrder: vi.fn() }));
vi.mock("@/lib/shopTracking", () => ({ trackConfirmedPurchase: vi.fn() }));
vi.mock("@/components/site/SiteLayout", () => ({ SiteLayout: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/site/CustomerForm", () => ({ CustomerForm: () => <div /> }));
vi.mock("@/components/site/StoreImage", () => ({ StoreImage: () => <div /> }));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ children }: any) => <span>{children}</span>,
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
  cart.remove.mockClear();
});

describe("Checkout item removal", () => {
  it("shows a delete button for every product when the order has several products", () => {
    cart.items = [item("a", "Canapé Luna"), item("b", "Fauteuil Nina")];
    render(<Checkout />);
    const buttons = screen.getAllByRole("button", { name: "Supprimer" });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[0]);
    expect(cart.remove).toHaveBeenCalledWith("a");
  });

  it("hides the delete button when the order has only one product", () => {
    cart.items = [item("a", "Canapé Luna")];
    render(<Checkout />);
    expect(screen.queryByRole("button", { name: "Supprimer" })).toBeNull();
    expect(screen.getByText("Canapé Luna")).toBeInTheDocument();
  });
});
