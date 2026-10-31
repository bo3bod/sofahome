import { act, render, screen, waitFor, cleanup } from "@testing-library/react";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteLayout } from "@/components/site/SiteLayout";

vi.mock("@/lib/data", () => ({ useSettings: () => ({ data: {} }), useProducts: () => ({ data: [] }), cachedStoreName: () => "SOFAHOME" }));
vi.mock("@/lib/cart", () => ({ useCart: () => ({ count: 0 }) }));
vi.mock("@/lib/favorites", () => ({ useFavorites: () => ({ ids: [] }) }));
vi.mock("@/components/site/StoreMap", () => ({ StoreMap: () => null }));
vi.mock("@/components/site/OfferPopup", () => ({ OfferPopup: () => null }));

afterEach(cleanup);

describe("Store navigation selection", () => {
  it("selects only Accueil at / and only Produits at /#products, then restores Accueil", async () => {
    const root = createRootRoute({ component: () => <SiteLayout popup={false}><div id="products" /></SiteLayout> });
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