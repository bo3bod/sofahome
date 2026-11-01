import { describe, expect, it } from "vitest";
import config from "../../capacitor.config";

describe("native compatibility during rebranding", () => {
  it("uses the official manager display name", () => {
    expect(config.appName).toBe("SOFAHOME Manager");
  });

  it("preserves the installed Android application identity", () => {
    expect(config.appId).toBe("ma.sofamaroc.manager");
  });

  it("preserves existing notification presentation settings", () => {
    expect(config.plugins?.PushNotifications?.presentationOptions).toEqual(["badge", "sound", "alert"]);
  });

  it("keeps the manager on the official HTTPS domain without allowing cleartext", () => {
    expect(config.server?.url).toBe("https://sofahome.ma/admin");
    expect(config.server?.cleartext).toBe(false);
  });
});