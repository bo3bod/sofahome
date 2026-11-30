import { act, render, screen, waitFor, cleanup } from "@testing-library/react";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider, useLocation } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteLayout } from "@/components/site/SiteLayout";

vi.mock("@/lib/data", () => ({ useSettings: () => ({ data: { whatsapp: "212600000000" } }), useProducts: () => ({ data: [] }), cachedStoreName: () => "SOFAHOME" }));
vi.mock("@/lib/cart", () => ({ useCart: () => ({ count: 0 }) }));
vi.mock("@/lib/favorites", () => ({ useFavorites: () => ({ ids: [] }) }));
vi.mock("@/components/site/StoreMap", () => ({ StoreMap: () => null }));
vi.mock("@/components/site/OfferPopup", () => ({ OfferPopup: () => null }));

afterEach(cleanup);

describe("Store navigation selection", () => {
  it("keeps only header WhatsApp support on checkout and restores floating chat elsewhere", async () => {
    const root = createRootRoute({ component: () => {
      const { pathname } = useLocation();
      return <SiteLayout popup={false} checkout={pathname === "/checkout"}><div /></SiteLayout>;
    } });
    const home = createRoute({ getParentRoute: () => root, path: "/" });
    const checkout = createRoute({ getParentRoute: () => root, path: "/checkout" });
    const router = createRouter({ routeTree: root.addChildren([home, checkout]), history: createMemoryHistory({ initialEntries: ["/checkout"] }) });
    const { container } = render(<RouterProvider router={router} />);
    await screen.findByRole("button", { name: "Menu" });
    expect(container.querySelectorAll('a[href^="https://wa.me/"]')).toHaveLength(1);
    expect(container.querySelector('header a[href^="https://wa.me/"]')).not.toBeNull();
    expect(screen.queryByRole("link", { name: "Discuter sur WhatsApp" })).toBeNull();
    await act(async () => { await router.navigate({ to: "/" }); });
    expect(await screen.findByRole("link", { name: "Discuter sur WhatsApp" })).toHaveAttribute("href", "https://wa.me/212600000000");
    await act(async () => { await router.navigate({ to: "/checkout" }); });
    expect(container.querySelectorAll('a[href^="https://wa.me/"]')).toHaveLength(1);
    expect(container.querySelector('header a[href^="https://wa.me/"]')).not.toBeNull();
    expect(screen.queryByRole("link", { name: "Discuter sur WhatsApp" })).toBeNull();
  });

  it("selects only Accueil at / and only Produits at /#products, then restores Accueil", async () => {
    const root = createRootRoute({ component: () => <SiteLayout popup={false}><div /></SiteLayout> });
    const home = createRoute({ getParentRoute: () => root, path: "/" });
    const router = createRouter({ routeTree: root.addChildren([home]), history: createMemoryHistory({ initialEntries: ["/"] }) });
    render(<RouterProvider router={router} />);
    const homeLinks = await screen.findAllByRole("link", { name: "Accueil" });
    const productLinks = screen.getAllByRole("link", { name: "Produits" });
    await waitFor(() => expect(homeLinks[0].getAttribute("data-status")).toBe("active"));
    expect(productLinks[0].getAttribute("data-status")).not.toBe("active");
    await act(async () => { await router.navigate({ to: "/", hash: "products" }); });
    await waitFor(() => expect(productLinks[0].getAttribute("data-status")).toBe("active"));
    expect(homeLinks[0].getAttribute("data-status")).not.toBe("active");
    await act(async () => { await router.navigate({ to: "/" }); });
    await waitFor(() => expect(homeLinks[0].getAttribute("data-status")).toBe("active"));
    expect(productLinks[0].getAttribute("data-status")).not.toBe("active");
  });
});