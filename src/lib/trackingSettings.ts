export type TrackingSettings = {
  meta_id: string; meta_enabled: boolean; ga4_id: string; ga4_enabled: boolean;
  gtm_id: string; gtm_enabled: boolean; custom_head: string; custom_body: string;
  custom_enabled: boolean; test_mode: boolean;
};
export const EMPTY_TRACKING: TrackingSettings = { meta_id: '', meta_enabled: false, ga4_id: '', ga4_enabled: false, gtm_id: '', gtm_enabled: false, custom_head: '', custom_body: '', custom_enabled: false, test_mode: true };
export function scriptSources(code: string): string[] {
  if (code.length > 10000) throw new Error('Code limité à 10 000 caractères.');
  const pattern = /<script src="(https:\/\/(?:www\.clarity\.ms\/tag\/[a-zA-Z0-9]+|static\.hotjar\.com\/c\/hotjar-\d+\.js\?sv=\d+))"(?: async)?><\/script>/g;
  const urls = Array.from(code.matchAll(pattern), m => m[1]).filter((u): u is string => !!u);
  if (code.replace(pattern, '').trim()) throw new Error('Seules les balises script externes HTTPS Clarity et Hotjar sont acceptées, sans code inline ni HTML.');
  return [...new Set(urls)];
}
export function validateTracking(value: TrackingSettings): TrackingSettings {
  const s = { ...value, meta_id: value.meta_id.trim(), ga4_id: value.ga4_id.trim().toUpperCase(), gtm_id: value.gtm_id.trim().toUpperCase() };
  for (const [id, enabled, pattern, label] of [[s.meta_id, s.meta_enabled, /^\d{5,25}$/, 'Meta Pixel'], [s.ga4_id, s.ga4_enabled, /^G-[A-Z0-9]{4,20}$/, 'GA4'], [s.gtm_id, s.gtm_enabled, /^GTM-[A-Z0-9]{4,20}$/, 'GTM']] as const) {
    if ((id && !pattern.test(id)) || (enabled && !id)) throw new Error(`Identifiant ${label} invalide.`);
  }
  if (s.gtm_enabled && (s.meta_enabled || s.ga4_enabled)) throw new Error('Utilisez GTM ou les intégrations directes, pas les deux, pour éviter les doublons.');
  scriptSources(s.custom_head); scriptSources(s.custom_body);
  return s;
}
export function integrationStatus(enabled: boolean, id: string) {
  return !id ? 'Non configuré' : !enabled ? 'Désactivé' : 'Configuré';
}
export type ShopEvent = 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase';
export function eventAllowed(s: TrackingSettings, permitted: boolean) { return permitted && !s.test_mode; }
