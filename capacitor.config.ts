import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ma.sofamaroc.manager",
  appName: "SOFAHOME Manager",
  webDir: "public",
  server: { url: "https://sofahome.ma/admin", cleartext: false },
  android: { backgroundColor: "#000000" },
  plugins: { PushNotifications: { presentationOptions: ["badge", "sound", "alert"] } },
};

export default config;
