/** Accept only database UUIDs, never notification-provided routes. */
export function notificationOrderId(value: unknown): string | undefined {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ? value.toLowerCase() : undefined;
}

export function orderNotificationTarget(data: unknown) {
  const order_id = notificationOrderId(
    data && typeof data === "object" ? (data as Record<string, unknown>).order_id : undefined,
  );
  return { to: "/admin/orders" as const, search: order_id ? { order_id } : {} };
}