import { describe, expect, it, vi } from "vitest";
import { changeOwnAdminEmail } from "./account.server";

function dependencies() {
  return {
    hasAdminRole: vi.fn(async () => true),
    getCurrentEmail: vi.fn(async () => "owner@example.com"),
    verifyPassword: vi.fn(async () => "owner-id" as string | undefined),
    updateEmail: vi.fn(async () => {}),
  };
}

describe("admin email change", () => {
  it("accepts a valid new address without depending on email delivery", async () => {
    const deps = dependencies();
    await expect(changeOwnAdminEmail("owner-id", { email: " new@example.net ", currentPassword: "current-secret" }, deps)).resolves.toEqual({ email: "new@example.net" });
    expect(deps.updateEmail).toHaveBeenCalledWith("owner-id", "new@example.net");
  });
  it("rejects non-admin users before password verification or writes", async () => {
    const deps = dependencies();
    deps.hasAdminRole.mockResolvedValue(false);
    await expect(changeOwnAdminEmail("owner-id", { email: "new@example.net", currentPassword: "current-secret" }, deps)).rejects.toThrow("Accès refusé");
    expect(deps.verifyPassword).not.toHaveBeenCalled();
    expect(deps.updateEmail).not.toHaveBeenCalled();
  });
  it("requires the current password", async () => {
    const deps = dependencies();
    await expect(changeOwnAdminEmail("owner-id", { email: "new@example.net", currentPassword: "" }, deps)).rejects.toThrow("mot de passe actuel");
    expect(deps.updateEmail).not.toHaveBeenCalled();
  });
  it("does not update another account when password verification fails or returns another user", async () => {
    for (const id of [undefined, "another-id"]) {
      const deps = dependencies();
      deps.verifyPassword.mockResolvedValue(id);
      await expect(changeOwnAdminEmail("owner-id", { email: "new@example.net", currentPassword: "wrong" }, deps)).rejects.toThrow("incorrect");
      expect(deps.updateEmail).not.toHaveBeenCalled();
    }
  });
  it("rejects invalid email addresses", async () => {
    const deps = dependencies();
    await expect(changeOwnAdminEmail("owner-id", { email: "not-an-email", currentPassword: "current-secret" }, deps)).rejects.toThrow("invalide");
    expect(deps.updateEmail).not.toHaveBeenCalled();
  });
});