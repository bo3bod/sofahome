import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { orderNo } from "@/lib/pricing";
import { SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/thank-you")({
  validateSearch: (s: Record<string, unknown>) => ({ id: typeof s.id === "string" ? s.id : undefined }),
  head: () => ({
    meta: [
      { title: "Merci pour votre commande — SOFAMAROC" },
      { name: "description", content: "Votre commande a bien été reçue, nous vous contacterons bientôt." },
      { property: "og:title", content: "Merci pour votre commande — SOFAMAROC" },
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
  return (
    <SiteLayout popup={false}>
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center animate-fade-up">
        <div className="rounded-full bg-accent p-5"><CheckCircle2 className="h-16 w-16 text-brand" /></div>
        <h1 className="mt-6 font-display text-4xl font-bold">Merci !</h1>
        <p className="mt-3 text-muted-foreground">Votre commande a bien été reçue. Nous vous contacterons rapidement pour confirmer la livraison. Paiement à la livraison.</p>
        {id && <p className="mt-4 rounded-lg bg-muted px-4 py-2 text-sm">N° de commande : <b dir="ltr">#{orderNo(id)}</b></p>}
        <Link to="/" className="mt-8 rounded-full bg-brand px-8 py-3 font-bold text-primary-foreground">Continuer mes achats</Link>
      </div>
    </SiteLayout>
  );
}
