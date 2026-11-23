import { PasswordInput } from "@/components/admin/PasswordInput";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { sendTestPush } from "@/lib/push.functions";
import { updateAdminEmail } from "@/lib/account.functions";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { normalizeInstagramProfile } from "@/lib/instagram";
import { Save, MessageCircle, Mail, Store, KeyRound, Bell, Play, Upload, Facebook, Instagram, Youtube } from "lucide-react";
import { TikTokIcon } from "@/components/site/BrandIcons";
import { db, useAdminSettings, useInvalidate, uploadMedia } from "@/lib/data";
import { playOrderSound, playReviewSound } from "@/components/admin/OrderNotifier";
import { supabase } from "@/integrations/supabase/client";
import { Card, Field, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TrustCard } from "@/components/admin/TrustCard";
import { LayoutCard } from "@/components/admin/LayoutCard";
import { CheckoutSettings } from "@/components/admin/CheckoutSettings";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsPage,
  head: () => ({ meta: [
    { title: "Paramètres administrateur | SOFAHOME Manager" },
    { name: "description", content: "Gérez les paramètres de la boutique et votre compte administrateur SOFAHOME." },
    { property: "og:title", content: "Paramètres administrateur | SOFAHOME Manager" },
    { property: "og:description", content: "Paramètres de la boutique et compte administrateur SOFAHOME." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function SettingsPage() {
  const { data: s } = useAdminSettings();
  const inv = useInvalidate();
  const [f, setF] = useState({ store_name: "", logo_url: "" as string | null, whatsapp: "", facebook: "", instagram: "", tiktok: "", youtube: "", contact_email: "" as string | null, notify_email: "" as string | null, notify_sound_url: null as string | null, review_sound_url: null as string | null, store_address: "", maps_query: "", google_review_url: "", review_delay_minutes: 60 });
  useEffect(() => { if (s) setF({ store_name: s.store_name, logo_url: s.logo_url, whatsapp: s.whatsapp, facebook: s.facebook ?? "", instagram: s.instagram ?? "", tiktok: s.tiktok ?? "", youtube: s.youtube ?? "", contact_email: s.contact_email ?? null, notify_email: s.notify_email ?? null, notify_sound_url: s.notify_sound_url ?? null, review_sound_url: s.review_sound_url ?? null, store_address: s.store_address ?? "", maps_query: s.maps_query ?? "", google_review_url: s.google_review_url ?? "", review_delay_minutes: s.review_delay_minutes ?? 60 }); }, [s]);
  const save = async () => {
    const whatsapp = f.whatsapp.replace(/\D/g, "");
    const instagram = normalizeInstagramProfile(f.instagram);
    const { error } = await db.from("settings").update({ ...f, whatsapp, instagram, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) return toast.error(error.message);
    toast.success("Enregistré");
    inv("settings");
  };
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Paramètres</h1>
        <Button onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button>
      </div>
      <Card title="Numéro WhatsApp">
        <div className="flex items-start gap-3">
          <MessageCircle className="mt-7 h-6 w-6 text-primary" />
          <div className="flex-1"><Field label="Numéro avec indicatif pays, sans +" hint="Exemple : 212612345678 — les commandes WhatsApp arrivent ici"><Input dir="ltr" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} /></Field></div>
        </div>
      </Card>
      <Card title="Notifications de commandes par e-mail">
        <div className="flex items-start gap-3">
          <Mail className="mt-7 h-6 w-6 text-primary" />
          <div className="flex-1"><Field label="E-mail qui reçoit les nouvelles commandes"><Input type="email" dir="ltr" value={f.notify_email ?? ""} onChange={(e) => setF({ ...f, notify_email: e.target.value || null })} /></Field></div>
        </div>
      </Card>
      <LayoutCard />
      <CheckoutSettings />
      <TrustCard />
      <PushCard />
      <Card title="Son et notifications des nouvelles commandes">
        <div className="flex items-start gap-3">
          <Bell className="mt-1 h-6 w-6 text-primary" />
          <div className="flex-1 space-y-3 text-sm">
            <p className="text-muted-foreground">Quand l'admin est ouvert, chaque nouvelle commande joue ce son et affiche une notification sur l'appareil.</p>
            <div>Son actuel : <b>{f.notify_sound_url ? "Personnalisé" : "Bip par défaut"}</b></div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 hover:bg-muted">
                <Upload className="h-4 w-4" /> Choisir un son depuis l'appareil
                <input type="file" accept="audio/*" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0]; if (!file) return;
                  try { const m = await uploadMedia(file); setF((x) => ({ ...x, notify_sound_url: m.url })); toast.success("Son chargé — pensez à Enregistrer"); }
                  catch (err: any) { toast.error(err.message ?? "Échec"); }
                }} />
              </label>
              <Button variant="outline" onClick={() => playOrderSound(f.notify_sound_url)}><Play className="h-4 w-4" /> Tester</Button>
              {f.notify_sound_url && <Button variant="ghost" onClick={() => setF({ ...f, notify_sound_url: null })}>Revenir au bip</Button>}
              <Button variant="outline" onClick={async () => { if (!("Notification" in window)) return toast.error("Non supporté sur cet appareil"); const r = await Notification.requestPermission(); r === "granted" ? new Notification("Notifications activées", { body: f.store_name || "SOFAHOME" }) : toast.error("Notifications refusées dans le navigateur"); }}><Bell className="h-4 w-4" /> Activer les notifications</Button>
            </div>
          </div>
        </div>
      </Card>
      <Card title="Son des nouveaux avis clients">
        <div className="flex items-start gap-3">
          <Bell className="mt-1 h-6 w-6 text-primary" />
          <div className="flex-1 space-y-3 text-sm">
            <p className="text-muted-foreground">Ce son est joué à l'arrivée d'un nouvel avis, distinct du son des commandes.</p>
            <div>Son actuel : <b>{f.review_sound_url ? "Personnalisé" : "Carillon par défaut"}</b></div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 hover:bg-muted">
                <Upload className="h-4 w-4" /> Choisir un son depuis l'appareil
                <input type="file" accept="audio/*" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0]; if (!file) return;
                  try { const m = await uploadMedia(file); setF((x) => ({ ...x, review_sound_url: m.url })); toast.success("Son chargé — pensez à Enregistrer"); }
                  catch (err: any) { toast.error(err.message ?? "Échec"); }
                }} />
              </label>
              <Button variant="outline" onClick={() => playReviewSound(f.review_sound_url)}><Play className="h-4 w-4" /> Tester</Button>
              {f.review_sound_url && <Button variant="ghost" onClick={() => setF({ ...f, review_sound_url: null })}>Revenir au son par défaut</Button>}
            </div>
          </div>
        </div>
      </Card>
      <Card title="Boutique">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Store className="mt-7 h-6 w-6 text-primary" />
            <div className="flex-1"><Field label="Nom de la boutique"><Input value={f.store_name} onChange={(e) => setF({ ...f, store_name: e.target.value })} /></Field></div>
          </div>
          <Field label="Logo">
            <MediaUploader accept="image/*" multiple={false} value={f.logo_url ? [{ url: f.logo_url, type: "image" }] : []} onChange={(m) => setF({ ...f, logo_url: m[0]?.url ?? null })} label="Téléverser le logo" />
          </Field>
        </div>
      </Card>
      <Card title="Réseaux sociaux et e-mail public">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Chaque réseau affiché ci-dessous apparaît dans le pied de page du site uniquement si son lien est rempli. Laissez vide pour le cacher.</p>
          <div className="flex items-start gap-3">
            <Facebook className="mt-7 h-6 w-6 text-primary" />
            <div className="flex-1"><Field label="Facebook" hint="Lien complet, ex. https://facebook.com/votrepage"><Input dir="ltr" value={f.facebook} onChange={(e) => setF({ ...f, facebook: e.target.value })} /></Field></div>
          </div>
          <div className="flex items-start gap-3">
            <Instagram className="mt-7 h-6 w-6 text-primary" />
            <div className="flex-1"><Field label="Instagram" hint="Lien du compte ou nom d'utilisateur, ex. https://instagram.com/votrecompte ou @votrecompte"><Input dir="ltr" value={f.instagram} onChange={(e) => setF({ ...f, instagram: e.target.value })} /></Field></div>
          </div>
          <div className="flex items-start gap-3">
            <TikTokIcon className="mt-7 h-6 w-6 text-primary" />
            <div className="flex-1"><Field label="TikTok" hint="Lien complet, ex. https://tiktok.com/@votrecompte"><Input dir="ltr" value={f.tiktok} onChange={(e) => setF({ ...f, tiktok: e.target.value })} /></Field></div>
          </div>
          <div className="flex items-start gap-3">
            <Youtube className="mt-7 h-6 w-6 text-primary" />
            <div className="flex-1"><Field label="YouTube" hint="Lien complet, ex. https://youtube.com/@votrechaine"><Input dir="ltr" value={f.youtube} onChange={(e) => setF({ ...f, youtube: e.target.value })} /></Field></div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="mt-7 h-6 w-6 text-primary" />
            <div className="flex-1"><Field label="E-mail public (affiché aux clients)" hint="Ex. contact@sofahome.ma — visible dans le pied de page"><Input type="email" dir="ltr" value={f.contact_email ?? ""} onChange={(e) => setF({ ...f, contact_email: e.target.value || null })} /></Field></div>
          </div>
        </div>
      </Card>
      <Card title="Emplacement du magasin (Google Maps)">
        <div className="space-y-4">
          <Field label="Adresse affichée" hint="Ex. : 12 Bd Zerktouni, Casablanca"><Input value={f.store_address} onChange={(e) => setF({ ...f, store_address: e.target.value })} /></Field>
          <Field label="Position sur la carte" hint="Nom du magasin tel qu'il apparaît sur Google Maps, son adresse, ou des coordonnées (ex. 33.5899,-7.6039)"><Input value={f.maps_query} onChange={(e) => setF({ ...f, maps_query: e.target.value })} /></Field>
          <Field label="Lien « Laisser un avis Google »" hint="Dans Google Business Profile : « Demander des avis » → copiez le lien (ex. https://g.page/r/.../review)"><Input dir="ltr" value={f.google_review_url} onChange={(e) => setF({ ...f, google_review_url: e.target.value })} /></Field>
          {f.maps_query && <iframe title="Carte" className="h-56 w-full rounded-xl border" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(f.maps_query)}&z=15&output=embed`} />}
        </div>
      </Card>
      <Card title="Avis après livraison">
        <Field label="Délai avant d'afficher la demande d'avis (en minutes)" hint="Après le passage de la commande en « Livrée ». 60 = 1 heure, 1440 = 1 jour.">
          <Input type="number" min={0} value={f.review_delay_minutes} onChange={(e) => setF({ ...f, review_delay_minutes: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
        </Field>
      </Card>
      <AccountCard />
    </div>
  );
}

function AccountCard() {
  const changeEmail = useServerFn(updateAdminEmail);
  const [email, setEmail] = useState("");
  const [current, setCurrent] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  const save = async () => {
    setBusy(true);
    try {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError || !data.user) throw new Error("Session expirée. Reconnectez-vous");
      const emailChanged = email.trim() !== data.user.email;
      if (!emailChanged && !pw) return toast.info("Aucune modification");
      if (!current) throw new Error("Saisissez votre mot de passe actuel");
      if (pw && pw.length < 8) throw new Error("Le mot de passe doit contenir au moins 8 caractères");
      if (emailChanged) {
        const result = await changeEmail({ data: { email: email.trim(), currentPassword: current } });
        setEmail(result.email);
        toast.success("E-mail de connexion modifié, sans confirmation par e-mail");
        await supabase.auth.refreshSession();
      }
      if (pw) {
        const { error } = await supabase.auth.updateUser({ password: pw, current_password: current });
        if (error) throw new Error(error.message);
        toast.success("Mot de passe modifié");
      }
      setPw(""); setCurrent("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de modifier le compte");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card title="Compte d'accès au tableau de bord">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-7 h-6 w-6 text-primary" />
          <div className="flex-1 space-y-4">
            <Field label="E-mail de connexion"><Input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="Mot de passe actuel" hint="Requis pour modifier l'e-mail ou le mot de passe"><PasswordInput dir="ltr" value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
            <Field label="Nouveau mot de passe"><PasswordInput dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
          </div>
        </div>
        <Button onClick={save} disabled={busy}><Save className="h-4 w-4" /> Enregistrer le compte</Button>
      </div>
    </Card>
  );
}

function PushCard() {
  const send = useServerFn(sendTestPush);
  const [status, setStatus] = useState("");
  const [devices, setDevices] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setStatus(localStorage.getItem("push-status") ?? "Navigateur (pas l'application Android)");
    const { count } = await supabase.from("device_tokens").select("token", { count: "exact", head: true });
    setDevices(count ?? 0);
  };
  useEffect(() => { refresh(); const t = setInterval(refresh, 3000); return () => clearInterval(t); }, []);
  return (
    <Card title="Notifications Android (application SOFAHOME Manager)">
      <div className="space-y-2 text-sm">
        <div>Cet appareil : <b>{status}</b></div>
        <div>Appareils enregistrés : <b>{devices ?? "..."}</b></div>
        <Button disabled={busy} onClick={async () => {
          setBusy(true);
          try {
            const r = await send();
            if (!r.devices) toast.error("Aucun appareil enregistré. Ouvrez l'application Android et acceptez les notifications.");
            else if (r.sent) toast.success(`Notification envoyée à ${r.sent} appareil(s)`);
            else toast.error(r.errors.join(" | ") || "Échec");
          } catch (e: any) { toast.error(e.message ?? "Échec"); } finally { setBusy(false); refresh(); }
        }}><Bell className="h-4 w-4" /> Envoyer une notification test</Button>
      </div>
    </Card>
  );
}
