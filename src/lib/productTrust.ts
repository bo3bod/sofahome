export function isMobileProductBenefit(item: { icon: string; title: string }): boolean {
  return !["card", "package"].includes(item.icon) && !/paiement sécurisé|emballage anti-choc/i.test(item.title);
}

export function productBenefitTitle(title: string): string {
  return /garantie/i.test(title) ? title.replace(/\d+\s*ans?\b/i, "10 ans") : title;
}