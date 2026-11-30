import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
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
vi.mock("@/components/site/CustomerForm", () => ({ CustomerForm: () => <div>Delivery form</div> }));
vi.mock("@/components/site/StoreImage", () => ({ StoreImage: () => <div /> }));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ children }: any) => <span>{children}</span>,
    useNavigate: () => () => undefined,
  };
});

import { toast } from "sonner";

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
  cart.setQty.mockClear();
  (toast.error as any).mockClear();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Checkout item removal", () => {
  it("scrolls to delivery information once exactly four seconds after entry", () => {
    vi.useFakeTimers();
    cart.items = [item("a", "Canapé Luna")];
    render(<Checkout />);
    const form = screen.getByText("Delivery form").parentElement;
    if (!form) throw new Error("Missing delivery container");
    const scroll = vi.fn();
    form.scrollIntoView = scroll;
    act(() => { vi.advanceTimersByTime(3999); });
    expect(scroll).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: "start", behavior: "smooth" });
    act(() => { vi.advanceTimersByTime(5000); });
    expect(scroll).toHaveBeenCalledTimes(1);
  });

  it("cancels the delayed scroll when leaving checkout before four seconds", () => {
    vi.useFakeTimers();
    cart.items = [item("a", "Canapé Luna")];
    const { unmount } = render(<Checkout />);
    const form = screen.getByText("Delivery form").parentElement;
    if (!form) throw new Error("Missing delivery container");
    const scroll = vi.fn();
    form.scrollIntoView = scroll;
    unmount();
    act(() => { vi.advanceTimersByTime(4000); });
    expect(scroll).not.toHaveBeenCalled();
  });

  it("reduces a product quantity one unit at a time and stops at one", () => {
    cart.items = [{ ...item("a", "Canapé Luna"), qty: 3 }];
    const { rerender } = render(<Checkout />);
    fireEvent.click(screen.getByRole("button", { name: "− Quantité : Canapé Luna" }));
    expect(cart.setQty).toHaveBeenLastCalledWith("a", 2);
    cart.items = [{ ...item("a", "Canapé Luna"), qty: 2 }];
    rerender(<Checkout />);
    fireEvent.click(screen.getByRole("button", { name: "− Quantité : Canapé Luna" }));
    expect(cart.setQty).toHaveBeenLastCalledWith("a", 1);
    cart.items = [item("a", "Canapé Luna")];
    rerender(<Checkout />);
    const minus = screen.getByRole("button", { name: "− Quantité : Canapé Luna" });
    expect(minus).toBeDisabled();
    fireEvent.click(minus);
    expect(cart.setQty).toHaveBeenCalledTimes(2);
  });

  it("increases a product quantity from the checkout stepper", () => {
    cart.items = [item("a", "Canapé Luna")];
    render(<Checkout />);
    fireEvent.click(screen.getByRole("button", { name: "+ Quantité : Canapé Luna" }));
    expect(cart.setQty).toHaveBeenLastCalledWith("a", 2);
  });

  it("keeps every product's stepper independent", () => {
    cart.items = [item("a", "Canapé Luna"), { ...item("b", "Fauteuil Nina"), qty: 4 }];
    render(<Checkout />);
    fireEvent.click(screen.getByRole("button", { name: "+ Quantité : Canapé Luna" }));
    fireEvent.click(screen.getByRole("button", { name: "− Quantité : Fauteuil Nina" }));
    expect(cart.setQty).toHaveBeenNthCalledWith(1, "a", 2);
    expect(cart.setQty).toHaveBeenNthCalledWith(2, "b", 3);
  });

  it("warns instead of exceeding ninety-nine pieces", () => {
    cart.items = [{ ...item("a", "Canapé Luna"), qty: 99 }];
    render(<Checkout />);
    fireEvent.click(screen.getByRole("button", { name: "+ Quantité : Canapé Luna" }));
    expect(cart.setQty).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Maximum 99 pièces pour ce produit.");
  });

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
