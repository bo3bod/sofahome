import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { orderNo } from "@/lib/pricing";
import { SiteLayout } from "@/components/site/SiteLayout";
import { InstallButton } from "@/components/site/InstallButton";
import { useEffect } from "react";
import { rememberOrder } from "./suivi.$id";

export const Route = createFileRoute("/thank-you")({
  validateSearch: (s: Record<string, unknown>) => ({ id: typeof s.id === "string" ? s.id : undefined }),
  head: () => ({
    meta: [
      { title: "Merci pour votre commande — SOFAHOME" },
      { name: "description", content: "Votre commande a bien été reçue, nous vous contacterons bientôt." },
      { property: "og:title", content: "Merci pour votre commande — SOFAHOME" },
      { property: "og:description", content: "Votre commande a bien été reçue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ThankYou,
});

function ThankYou() {
  const { id } = Route.useSearch();
  useEffect(() => { if (id) rememberOrder(id); }, [id]);
  return (
    <SiteLayout popup={false}>
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center animate-fade-up">
        <div className="rounded-full bg-accent p-5"><CheckCircle2 className="h-16 w-16 text-brand" /></div>
        <h1 className="mt-6 font-display text-4xl font-bold">Merci !</h1>
        <p className="mt-3 text-muted-foreground">Votre commande a bien été reçue. Nous vous contacterons rapidement pour confirmer la livraison. Paiement à la livraison.</p>
        {id && <p className="mt-4 rounded-lg bg-muted px-4 py-2 text-sm">N° de commande : <b dir="ltr">#{orderNo(id)}</b></p>}
        {id && (
          <div className="mt-8 w-full space-y-3 rounded-2xl border-2 border-foreground p-5">
            <p className="text-sm font-bold">Suivez chaque étape : préparation, emballage, expédition et livraison.</p>
            <InstallButton />
            <Link to="/suivi/$id" params={{ id }} className="block rounded-full bg-brand px-6 py-3 font-bold text-primary-foreground">Suivre ma commande</Link>
          </div>
        )}
        <Link to="/" className="mt-6 text-sm font-bold underline underline-offset-4 hover:text-brand">Continuer mes achats</Link>
      </div>
    </SiteLayout>
  );
}
