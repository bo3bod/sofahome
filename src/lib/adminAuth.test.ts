import { describe, expect, it } from "vitest";
import { isTransientAdminAuthError } from "./adminAuth";

describe("admin session recovery", () => {
  it("preserves the session when the backend cannot be reached", () => {
    expect(isTransientAdminAuthError({ name: "AuthRetryableFetchError", status: 0 })).toBe(true);
    expect(isTransientAdminAuthError({ status: 503 })).toBe(true);
  });

  it("does not treat an invalid or expired login as a network failure", () => {
    expect(isTransientAdminAuthError({ status: 401 })).toBe(false);
    expect(isTransientAdminAuthError({ status: 403 })).toBe(false);
  });
});
