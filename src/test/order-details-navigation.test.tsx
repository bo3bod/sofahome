import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/admin.orders";

const id = "7d0b46d6-6705-410a-a000-5601378f20e0";
const mocks = vi.hoisted(() => ({ navigate: vi.fn().mockResolvedValue(undefined), detail: null as any, id: "7d0b46d6-6705-410a-a000-5601378f20e0" }));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-router")>(),
  useNavigate: () => mocks.navigate,
}));
vi.mock("@/lib/data", () => ({
  cachedStoreName: () => "SOFAHOME",
  useSettings: () => ({ data: {} }),
  db: { from: () => ({ select: () => ({
    order: () => ({ limit: async () => ({ data: [] }) }),
    eq: (_key: string, value: string) => ({ maybeSingle: async () => ({ data: value === mocks.id ? mocks.detail : null, error: null }) }),
  }) }) },
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  channel: () => ({ on: () => ({ subscribe: () => ({}) }) }), removeChannel: vi.fn(),
} }));
vi.mock("@/components/admin/OrderNotifier", () => ({ markOrdersSeen: vi.fn() }));
beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(Route, "useSearch").mockReturnValue({ order_id: id });
  mocks.detail = { id, customer_name: "Client test", phone: "0600000000", city: "Rabat", address: "Adresse test", items: [], total: 8500, source: "site", status: "new" };
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
function showOrders() {
  const Component = Route.options.component;
  if (!Component) throw new Error("Orders component missing");
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}><Component /></QueryClientProvider>);
}
describe("order detail notification links", () => {
  it("fetches the exact order even when it is absent from the current list", async () => {
    showOrders();
    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Client test")).toBeTruthy();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it("returns to Orders when the requested UUID does not exist", async () => {
    mocks.detail = null;
    showOrders();
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin/orders", search: {}, replace: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});