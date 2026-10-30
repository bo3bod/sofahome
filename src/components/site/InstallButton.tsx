import { useEffect, useState } from "react";
import { Download, BellRing, Share } from "lucide-react";
import { toast } from "sonner";

/** Bouton « Installer » (Ajouter à l'écran d'accueil) + autorisation des notifications de suivi. */
export function InstallButton() {
  const [evt, setEvt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const h = (e: Event) => { e.preventDefault(); setEvt(e); };
    window.addEventListener("beforeinstallprompt", h);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  const go = async () => {
    if ("Notification" in window && Notification.permission === "default") await Notification.requestPermission().catch(() => {});
    if (evt) { evt.prompt(); const r = await evt.userChoice; if (r?.outcome === "accepted") setInstalled(true); setEvt(null); return; }
    if (ios) return toast.info("Sur iPhone : touchez « Partager » puis « Sur l'écran d'accueil ».", { duration: 8000 });
    toast.info("Ouvrez le menu de votre navigateur puis « Installer l'application » / « Ajouter à l'écran d'accueil ».", { duration: 8000 });
  };

  if (installed) return <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground"><BellRing className="h-4 w-4 text-brand" /> Application installée — suivez votre commande depuis l'écran d'accueil.</p>;
  return (
    <button onClick={go} className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-header px-6 py-3 font-bold text-header-foreground transition hover:border-brand">
      {ios ? <Share className="h-5 w-5" /> : <Download className="h-5 w-5" />} Installer l'app pour suivre ma commande
    </button>
  );
}
