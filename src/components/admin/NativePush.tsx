import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { orderNotificationTarget } from "@/lib/orderNotification";

export const pushStatus = { value: "Navigateur (pas l'application Android)" };
const set = (v: string) => { pushStatus.value = v; try { localStorage.setItem("push-status", v); } catch {} };

/** Inscrit l'appareil Android (app SOFAHOME Manager) aux notifications push. Ne fait rien dans un navigateur. */
export function NativePush({ authReady = false }: { authReady?: boolean }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState<ReturnType<typeof orderNotificationTarget> | null>(null);
  const [listening, setListening] = useState(false);
  const ready = useRef(authReady);
  ready.current = authReady;
  useEffect(() => {
    if (!authReady || !pending) return;
    void navigate(pending).then(() => setPending((current) => current === pending ? null : current));
  }, [authReady, pending, navigate]);
  useEffect(() => {
    let disposed = false;
    const listeners: { remove: () => Promise<void> }[] = [];
    const keep = async (listener: { remove: () => Promise<void> }) => {
      if (disposed) await listener.remove(); else listeners.push(listener);
    };
    (async () => {
      const { Capacitor } = await import("@capacitor/core");
      if (!Capacitor.isNativePlatform() || disposed) return;
      set("Application Android : initialisation...");
      const { PushNotifications } = await import("@capacitor/push-notifications");
      // Install the action listener first: Capacitor replays retained cold-start actions.
      await keep(await PushNotifications.addListener("pushNotificationActionPerformed", ({ notification }) => {
        setPending(orderNotificationTarget(notification.data));
      }));
      await keep(await PushNotifications.addListener("pushNotificationReceived", (notification) => {
        toast(notification.title || "Nouvelle commande", {
          description: notification.body,
          action: { label: "Voir la commande", onClick: () => setPending(orderNotificationTarget(notification.data)) },
        });
      }));
      await PushNotifications.createChannel({ id: "orders", name: "Commandes", importance: 5, sound: "default", visibility: 1, vibration: true }).catch(() => {});
      await keep(await PushNotifications.addListener("registration", async ({ value }) => {
        if (!ready.current) return;
        const { data } = await supabase.auth.getUser();
        if (!data.user) return set("Jeton reçu mais non connecté");
        const { error } = await supabase.from("device_tokens").upsert({ token: value, user_id: data.user.id, platform: "android", updated_at: new Date().toISOString() });
        set(error ? `Erreur d'enregistrement : ${error.message}` : "Appareil enregistré");
      }));
      await keep(await PushNotifications.addListener("registrationError", (e: any) => set(`Erreur Firebase : ${e?.error ?? JSON.stringify(e)}`)));
      if (!disposed) setListening(true);
    })().catch((e) => set(`Erreur : ${e?.message ?? e}`));
    return () => { disposed = true; listeners.forEach((listener) => { void listener.remove(); }); };
  }, []);
  useEffect(() => {
    if (!authReady || !listening) return;
    let disposed = false;
    (async () => {
      const { PushNotifications } = await import("@capacitor/push-notifications");
      let perm = await PushNotifications.checkPermissions();
      if (perm.receive !== "granted") perm = await PushNotifications.requestPermissions();
      if (perm.receive !== "granted") return set("Permission de notification refusée");
      if (!disposed) await PushNotifications.register();
    })().catch((e) => set(`Erreur : ${e?.message ?? e}`));
    return () => { disposed = true; };
  }, [authReady, listening]);
  return null;
}
