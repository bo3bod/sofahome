import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminSettings } from "@/lib/data";
import { formatMAD, orderNo } from "@/lib/pricing";
import { MANAGER_NAME } from "@/lib/brand";

/** Bip par défaut si aucun son personnalisé n'est choisi. */
function defaultBeep() {
  try {
    const ctx = new AudioContext();
    [0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.3, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.2);
    });
  } catch {}
}

/** Son par défaut des avis : deux notes montantes, différent du bip des commandes. */
function defaultReviewChime() {
  try {
    const ctx = new AudioContext();
    [[0, 660], [0.18, 990]].forEach(([t, f]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.35, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.35);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.35);
    });
  } catch {}
}

export function playReviewSound(url?: string | null) {
  if (!url) return defaultReviewChime();
  new Audio(url).play().catch(defaultReviewChime);
}

export function playOrderSound(url?: string | null) {
  if (!url) return defaultBeep();
  new Audio(url).play().catch(defaultBeep);
}

/** Écoute les nouvelles commandes partout dans l'admin : son + notification système + toast. */
export function OrderNotifier() {
  const { data: s } = useAdminSettings();
  const qc = useQueryClient();
  const sound = useRef<string | null | undefined>(null);
  sound.current = s?.notify_sound_url;

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
    const ch = supabase
      .channel(`notify-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (p) => {
        const o = p.new as any;
        const title = `${MANAGER_NAME} — Nouvelle commande #${orderNo(o.id)}`;
        const body = `${o.customer_name} — ${o.city} — ${formatMAD(o.total)}`;
        playOrderSound(sound.current);
        toast.success(title, { description: body });
        if ("Notification" in window && Notification.permission === "granted") {
          try { new Notification(title, { body, tag: o.id }); } catch {}
        }
        qc.invalidateQueries({ queryKey: ["orders"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);
  return null;
}

const SEEN_KEY = "orders-seen-at";
export const getOrdersSeen = () => (typeof window === "undefined" ? new Date().toISOString() : localStorage.getItem(SEEN_KEY) ?? new Date(0).toISOString());
export const markOrdersSeen = () => localStorage.setItem(SEEN_KEY, new Date().toISOString());
