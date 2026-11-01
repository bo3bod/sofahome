import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NativePush } from "./NativePush";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn().mockResolvedValue(undefined),
  listeners: new Map<string, (event: any) => void>(),
  retained: null as any,
  register: vi.fn().mockResolvedValue(undefined),
  toast: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => true } }));
vi.mock("sonner", () => ({ toast: (...args: any[]) => mocks.toast(...args) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser: vi.fn() } } }));
vi.mock("@capacitor/push-notifications", () => ({ PushNotifications: {
  addListener: vi.fn(async (name: string, callback: (event: any) => void) => {
    mocks.listeners.set(name, callback);
    if (name === "pushNotificationActionPerformed" && mocks.retained) callback(mocks.retained);
    return { remove: async () => { mocks.listeners.delete(name); } };
  }),
  createChannel: vi.fn().mockResolvedValue(undefined),
  checkPermissions: vi.fn().mockResolvedValue({ receive: "granted" }),
  register: (...args: any[]) => mocks.register(...args),
} }));
const id = "7d0b46d6-6705-410a-a000-5601378f20e0";
const action = { notification: { data: { order_id: id } } };
beforeEach(() => { vi.clearAllMocks(); mocks.listeners.clear(); mocks.retained = null; });
afterEach(cleanup);
async function clickAction(event = action) {
  await waitFor(() => expect(mocks.listeners.has("pushNotificationActionPerformed")).toBe(true));
  await act(async () => { mocks.listeners.get("pushNotificationActionPerformed")?.(event); });
}
describe("native notification lifecycle", () => {
  it("retains a closed-app click until authentication and admin access restore", async () => {
    mocks.retained = action;
    const view = render(<NativePush authReady={false} />);
    await waitFor(() => expect(mocks.listeners.has("pushNotificationReceived")).toBe(true));
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(mocks.register).not.toHaveBeenCalled();
    view.rerender(<NativePush authReady />);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin/orders", search: { order_id: id } }));
  });
  it("opens the exact order on a background notification click", async () => {
    render(<NativePush authReady />);
    await clickAction();
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin/orders", search: { order_id: id } }));
  });
  it("opens the exact order from the foreground notification action", async () => {
    render(<NativePush authReady />);
    await waitFor(() => expect(mocks.listeners.has("pushNotificationReceived")).toBe(true));
    act(() => mocks.listeners.get("pushNotificationReceived")?.(action.notification));
    const options = mocks.toast.mock.calls[0]?.[1];
    await act(async () => options.action.onClick());
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin/orders", search: { order_id: id } }));
  });
  it("opens Orders rather than the dashboard for a malformed notification", async () => {
    render(<NativePush authReady />);
    await clickAction({ notification: { data: { order_id: "invalid" } } });
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin/orders", search: {} }));
  });
});