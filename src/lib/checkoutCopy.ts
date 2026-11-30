export const CHECKOUT_COPY = {
  cartStep: "Panier", informationStep: "Informations", confirmationStep: "Confirmation",
  orderTitle: "Votre commande", quantity: "Quantité", quantityMax: "Maximum 99 pièces pour ce produit.", removeItem: "Supprimer", delivery: "Livraison", freeDelivery: "Gratuite", total: "Total à payer",
  backToProduct: "Retour au produit", addMore: "Ajouter un produit",
  informationTitle: "Informations de livraison", name: "Nom complet", namePlaceholder: "Votre nom et prénom",
  phone: "Numéro de téléphone", phonePlaceholder: "06 00 00 00 00", city: "Ville", cityPlaceholder: "Écrivez votre ville",
  address: "Adresse", addressPlaceholder: "Ex. : Quartier, rue, n° de maison…",
  paymentTitle: "Paiement à la livraison", paymentDescription: "Vous payez en espèces à la réception de votre commande.",
  submit: "Confirmer la commande", submitting: "Envoi en cours…",
  deliveryTrust: "Livraison rapide", deliveryTrustDetail: "dans tout le Maroc",
  paymentTrust: "Paiement", paymentTrustDetail: "à la livraison", serviceTrust: "Service client", serviceTrustDetail: "à votre écoute",
  empty: "Le panier est vide.", shop: "Acheter maintenant", menu: "Menu", support: "Service client", whatsapp: "Discuter sur WhatsApp",
};
export type CheckoutCopy = typeof CHECKOUT_COPY;
export type CheckoutPresentation = { logo_url?: string | null; copy?: Partial<CheckoutCopy> };
export function checkoutCopy(config?: CheckoutPresentation): CheckoutCopy {
  return { ...CHECKOUT_COPY, ...config?.copy };
}