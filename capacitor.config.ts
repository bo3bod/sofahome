import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ma.sofamaroc.manager",
  appName: "SOFAMAROC Manager",
  webDir: "public",
  server: { url: "https://sofamaroc.lovable.app/admin", cleartext: false },
  android: { backgroundColor: "#000000" },
  plugins: { PushNotifications: { presentationOptions: ["badge", "sound", "alert"] } },
};

export default config;
