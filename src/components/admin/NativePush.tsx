import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/** Inscrit l'appareil Android (app SOFAMAROC Manager) aux notifications push. Ne fait rien dans un navigateur. */
export function NativePush() {
  const navigate = useNavigate();
  useEffect(() => {
    let cleanup = () => {};
    (async () => {
      const { Capacitor } = await import("@capacitor/core");
      if (!Capacitor.isNativePlatform()) return;
      const { PushNotifications } = await import("@capacitor/push-notifications");
      await PushNotifications.createChannel({ id: "orders", name: "Commandes", importance: 5, sound: "default", visibility: 1, vibration: true }).catch(() => {});
      const l1 = await PushNotifications.addListener("registration", async ({ value }) => {
        const { data } = await supabase.auth.getUser();
        if (!data.user) return;
        await supabase.from("device_tokens").upsert({ token: value, user_id: data.user.id, platform: "android", updated_at: new Date().toISOString() });
      });
      const l2 = await PushNotifications.addListener("pushNotificationActionPerformed", () => {
        navigate({ to: "/admin/orders" });
      });
      cleanup = () => { l1.remove(); l2.remove(); };
      let perm = await PushNotifications.checkPermissions();
      if (perm.receive !== "granted") perm = await PushNotifications.requestPermissions();
      if (perm.receive === "granted") await PushNotifications.register();
    })().catch((e) => console.error("push", e));
    return () => cleanup();
  }, [navigate]);
  return null;
}
