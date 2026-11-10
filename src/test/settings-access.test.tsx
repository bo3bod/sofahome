import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PropsWithChildren } from "react";
import { useSettings, useAdminSettings } from "@/lib/data";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: mocks }));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.rpc.mockResolvedValue({ data: { id: 1, store_name: "SOFAHOME", contact_email: "public@example.test" }, error: null });
  mocks.from.mockReturnValue({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: 1, notify_email: "private@example.test" }, error: null }) }) }) });
});
afterEach(cleanup);
function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: PropsWithChildren) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
describe("settings access boundaries", () => {
  it("reads public settings only through the safe projection, not the private table", async () => {
    const { result } = renderHook(() => useSettings(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.rpc).toHaveBeenCalledWith("storefront_settings");
    expect(mocks.from).not.toHaveBeenCalled();
    expect(result.current.data?.contact_email).toBe("public@example.test");
  });
  it("keeps private administrator settings outside the storefront cache", async () => {
    const { result } = renderHook(() => ({ admin: useAdminSettings(), public: useSettings() }), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.admin.isSuccess && result.current.public.isSuccess).toBe(true));
    expect(result.current.admin.data?.notify_email).toBe("private@example.test");
    expect(result.current.public.data?.notify_email).toBeUndefined();
  });
  it("does not request private settings before administrator access is confirmed", () => {
    renderHook(() => useAdminSettings(false), { wrapper: wrapper() });
    expect(mocks.from).not.toHaveBeenCalled();
  });
});