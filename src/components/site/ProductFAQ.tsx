import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const questions = [
  {
    id: "payment",
    question: "Dois-je payer en ligne pour commander ?",
    answer: "Non. Chez SOFAHOME, le paiement se fait à la livraison, en espèces. Vous pouvez choisir votre produit et passer votre commande sans paiement en ligne.",
  },
  {
    id: "delivery",
    question: "Livrez-vous dans ma ville ?",
    answer: "Nous livrons partout au Maroc. Pour connaître les modalités, les frais éventuels et le délai correspondant à votre adresse et au modèle choisi, contactez notre service client avant de commander.",
  },
  {
    id: "options",
    question: "Puis-je choisir le tissu, la couleur ou l’orientation ?",
    answer: "Oui, selon les options disponibles sur la fiche du produit. Sélectionnez votre tissu, votre couleur et, si le modèle le propose, l’orientation de l’angle. Vérifiez vos choix dans le panier avant de confirmer votre commande.",
  },
  {
    id: "dimensions",
    question: "Comment savoir si le canapé convient à mon salon ?",
    answer: "Consultez les dimensions indiquées dans « Caractéristiques techniques », puis mesurez votre espace et les accès : portes, couloirs et escaliers. Si le bouton « Essayez-le chez vous » est disponible, vous pouvez aussi visualiser le produit avec votre caméra. En cas de doute, notre service client peut vous aider à choisir.",
  },
  {
    id: "warranty",
    question: "Les produits bénéficient-ils d’une garantie ?",
    answer: "Oui, tous nos produits bénéficient d’une garantie de 10 ans. Pour connaître précisément sa couverture et ses conditions, contactez notre service client. Conservez votre référence de commande pour faciliter le suivi.",
  },
  {
    id: "order",
    question: "Que se passe-t-il après l’ajout au panier ?",
    answer: "Votre panier s’ouvre sur le côté : vous pouvez vérifier vos choix, modifier la quantité ou retirer un article. L’ajout au panier ne valide pas la commande. Cliquez sur « Commander » lorsque vous êtes prêt, puis renseignez vos coordonnées et votre adresse de livraison.",
  },
];

export function ProductFAQ() {
  return (
    <section id="faq" aria-labelledby="product-faq-heading" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-8 md:py-10">
      <h2 id="product-faq-heading" className="font-display text-2xl font-bold">Questions fréquentes</h2>
      <div aria-hidden="true" className="mb-5 mt-3 h-[3px] w-14 bg-brand" />
      <Accordion type="multiple" className="border-t">
        {questions.map(({ id, question, answer }) => (
          <AccordionItem key={id} value={id}>
            <AccordionTrigger className="gap-4 py-5 text-base font-semibold hover:text-brand hover:no-underline [&>svg]:text-brand">{question}</AccordionTrigger>
            <AccordionContent className="max-w-3xl pr-6 text-sm leading-relaxed text-muted-foreground md:text-base">{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}