type AuthErrorShape = {
  status?: unknown;
  name?: unknown;
  code?: unknown;
};

/** A temporary connection/server failure must not discard a valid admin session. */
export function isTransientAdminAuthError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { status, name, code } = error as AuthErrorShape;
  if (name === "AuthRetryableFetchError" || code === "NETWORK_ERROR") return true;
  return typeof status === "number" && (status === 0 || status === 408 || status === 425 || status === 429 || status >= 500);
}
