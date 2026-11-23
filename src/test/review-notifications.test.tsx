import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PropsWithChildren } from "react";
import { useReviewNotifications } from "@/hooks/use-review-notifications";
import { getReviewsSeen, markReviewsSeen, type ReviewAlert } from "@/lib/reviewNotifications";

const mocks = vi.hoisted(() => ({ path: "/admin", rows: [] as ReviewAlert[], callback: undefined as undefined | ((payload: { new: ReviewAlert }) => void), toast: vi.fn(), sound: vi.fn(), remove: vi.fn(), navigate: vi.fn(), subscribe: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mocks.navigate, useRouterState: ({ select }: { select: (state: unknown) => unknown }) => select({ location: { pathname: mocks.path } }) }));
vi.mock("@/lib/data", () => ({ useAdminSettings: () => ({ data: {} }) }));
vi.mock("sonner", () => ({ toast: { success: mocks.toast } }));
vi.mock("@/components/admin/OrderNotifier", () => ({ playReviewSound: mocks.sound }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: () => ({ select: () => ({ gt: (_column: string, seen: string) => Promise.resolve({ data: mocks.rows.filter((row) => row.created_at > seen), error: null }) }) }),
  channel: () => ({ on: (_event: string, _config: unknown, callback: typeof mocks.callback) => { mocks.callback = callback; return { subscribe: () => { mocks.subscribe(); return {}; } }; } }),
  removeChannel: mocks.remove,
} }));
const review = (id: string, created_at: string): ReviewAlert => ({ id, created_at, name: "Client test" });
beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); mocks.path = "/admin"; mocks.rows = []; mocks.callback = undefined; });
afterEach(cleanup);
function setup(userId: string | null = "admin-1") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const wrapper = ({ children }: PropsWithChildren) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useReviewNotifications(userId), { wrapper });
}

describe("new review notifications", () => {
  it("alerts on a new review and keeps its unread count until the reviews page opens", async () => {
    const { result, rerender } = setup();
    await waitFor(() => expect(mocks.callback).toBeTypeOf("function"));
    const incoming = review("new-review", "2026-11-03T17:00:00.000Z");
    mocks.rows.push(incoming);
    act(() => mocks.callback?.({ new: incoming }));
    await waitFor(() => expect(result.current).toBe(1));
    expect(mocks.toast).toHaveBeenCalledTimes(1);
    expect(mocks.sound).toHaveBeenCalledTimes(1);
    mocks.path = "/admin/products";
    rerender();
    expect(result.current).toBe(1);
    mocks.path = "/admin/reviews";
    rerender();
    await waitFor(() => expect(getReviewsSeen("admin-1")).toBe(incoming.created_at));
    expect(result.current).toBe(0);
    mocks.path = "/admin";
    rerender();
    expect(result.current).toBe(0);
  });
  it("persists acknowledgment across remounts without affecting another administrator", async () => {
    mocks.rows = [review("old", "2026-11-03T16:00:00.000Z")];
    markReviewsSeen("admin-1", mocks.rows);
    const first = setup();
    await waitFor(() => expect(first.result.current).toBe(0));
    first.unmount();
    const second = setup("admin-2");
    await waitFor(() => expect(second.result.current).toBe(1));
  });
  it("does not acknowledge newer reviews that have not been fetched", () => {
    const loaded = review("loaded", "2026-11-03T16:00:00.000Z");
    const unseen = review("later", "2026-11-03T16:00:01.000Z");
    markReviewsSeen("admin-1", [loaded]);
    expect(unseen.created_at > getReviewsSeen("admin-1")).toBe(true);
  });
  it("acknowledges arrivals while viewing reviews without changing the review record", async () => {
    mocks.path = "/admin/reviews";
    const { result } = setup();
    await waitFor(() => expect(mocks.callback).toBeTypeOf("function"));
    const incoming = review("incoming", "2026-11-03T17:00:00.000Z");
    mocks.rows.push(incoming);
    act(() => mocks.callback?.({ new: incoming }));
    await waitFor(() => expect(getReviewsSeen("admin-1")).toBe(incoming.created_at));
    expect(result.current).toBe(0);
    expect(mocks.rows).toEqual([incoming]);
  });
  it("subscribes only with admin access and releases the channel on unmount", async () => {
    const out = setup(null);
    expect(mocks.subscribe).not.toHaveBeenCalled();
    out.unmount();
    const admin = setup();
    await waitFor(() => expect(mocks.subscribe).toHaveBeenCalledTimes(1));
    admin.rerender();
    expect(mocks.subscribe).toHaveBeenCalledTimes(1);
    admin.unmount();
    expect(mocks.remove).toHaveBeenCalledTimes(1);
  });
});