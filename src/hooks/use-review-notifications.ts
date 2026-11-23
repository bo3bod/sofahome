import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAdminSettings } from "@/lib/data";
import { getReviewsSeen, markReviewsSeen, type ReviewAlert } from "@/lib/reviewNotifications";
import { playReviewSound } from "@/components/admin/OrderNotifier";
import { MANAGER_NAME } from "@/lib/brand";

export function useReviewNotifications(userId: string | null) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const viewing = path.replace(/\/$/, "") === "/admin/reviews";
  const { data: settings } = useAdminSettings(Boolean(userId));
  const sound = useRef(settings?.review_sound_url);
  sound.current = settings?.review_sound_url;
  const queryKey = ["review-notifications", userId];
  const { data: unread } = useQuery({
    queryKey,
    enabled: Boolean(userId),
    refetchInterval: 30_000,
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase.from("reviews").select("id,created_at,name").gt("created_at", getReviewsSeen(userId));
      if (error) throw error;
      return data as ReviewAlert[];
    },
  });

  useEffect(() => {
    if (!userId || !viewing || !unread?.length) return;
    markReviewsSeen(userId, unread);
    qc.setQueryData(["review-notifications", userId], []);
  }, [userId, viewing, unread, qc]);

  useEffect(() => {
    if (!userId) return;
    const channel = supabase.channel(`review-alerts-${userId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "reviews" }, (payload) => {
        const review = payload.new as ReviewAlert;
        playReviewSound(sound.current);
        const title = `${MANAGER_NAME} — Nouvel avis client`;
        const open = () => { navigate({ to: "/admin/reviews" }); };
        toast.success(title, { description: review.name, action: { label: "Voir les avis", onClick: open } });
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            const alert = new Notification(title, { body: review.name, tag: `review-${review.id}` });
            alert.onclick = () => { window.focus(); open(); alert.close(); };
          } catch { /* Browser notifications unavailable on this device. */ }
        }
        qc.invalidateQueries({ queryKey: ["reviews"] });
        qc.invalidateQueries({ queryKey: ["review-notifications", userId] });
      }).subscribe();
    const onStorage = (event: StorageEvent) => {
      if (event.key === `reviews-seen-at:${userId}`) qc.invalidateQueries({ queryKey: ["review-notifications", userId] });
    };
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener("storage", onStorage); supabase.removeChannel(channel); };
  }, [userId, qc, navigate]);

  return viewing ? 0 : unread?.length ?? 0;
}