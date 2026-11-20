import { canTrack } from './consent';
import { EMPTY_TRACKING, eventAllowed, type TrackingSettings, type ShopEvent } from './trackingSettings';
type Pixel = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; push?: Pixel; loaded: boolean; version: string };
declare global { interface Window { fbq?: Pixel; _fbq?: Pixel; dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }
let settings: TrackingSettings = EMPTY_TRACKING;
let initialized = '';
const sent = new Set<string>();
export function setTrackingSettings(s: TrackingSettings) { settings = s; }
export function googleTag(...args: unknown[]) {
  window.dataLayer ??= [];
  window.gtag ??= function () { window.dataLayer?.push(arguments); };
  window.gtag(...args);
}
export function loadTrackingScript(src: string, body = false) {
  if (Array.from(document.querySelectorAll('script[data-sofa-tracking]')).some(el => el.getAttribute('src') === src)) return;
  const script = document.createElement('script'); script.async = true; script.src = src; script.dataset['sofaTracking'] = 'true';
  script.onerror = () => window.dispatchEvent(new CustomEvent('tracking-status', { detail: { source: new URL(src).hostname, status: 'Erreur de chargement' } }));
  script.onload = () => window.dispatchEvent(new CustomEvent('tracking-status', { detail: { source: new URL(src).hostname, status: 'Script chargé — réception non vérifiée' } }));
  (body ? document.body : document.head).appendChild(script);
}
export function initPixel(id: string) {
  if (!window.fbq) {
    const fbq: Pixel = Object.assign((...args: unknown[]) => { if (fbq.callMethod) fbq.callMethod.apply(fbq, args); else fbq.queue.push(args); }, { queue: [] as unknown[][], loaded: true, version: '2.0' });
    fbq.push = fbq; window.fbq = fbq; window._fbq ??= fbq;
  }
  window.fbq('consent', 'grant');
  if (initialized !== id) { window.fbq('init', id, {}, { agent: 'lovable' }); initialized = id; }
  loadTrackingScript('https://connect.facebook.net/en_US/fbevents.js');
}
// Payloads contain product IDs, quantities and MAD values only; never customer data or query strings.
export async function trackShopEvent(name: ShopEvent, params: Record<string, unknown> = {}, id?: string) {
  const snapshot = settings;
  const [ads, analytics] = await Promise.all([canTrack('advertising'), canTrack('analytics')]);
  if (snapshot !== settings || location.pathname.startsWith('/admin')) return;
  const eventId = id ?? crypto.randomUUID();
  if (sent.has(eventId)) return;
  if (settings.test_mode) {
    window.dispatchEvent(new CustomEvent('tracking-test', { detail: { event: name, params, eventId, advertising: ads, analytics } }));
    return;
  }
  let dispatched = false;
  if (settings.meta_enabled && eventAllowed(settings, ads) && await canTrack('advertising')) {
    initPixel(settings.meta_id); window.fbq?.('track', name, params, { eventID: eventId }); dispatched = true;
  }
  if (settings.ga4_enabled && eventAllowed(settings, analytics) && await canTrack('analytics')) {
    const map = { PageView: 'page_view', ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' };
    googleTag('event', map[name], { ...params, send_to: settings.ga4_id }); dispatched = true;
  }
  if (settings.gtm_enabled && ads && analytics) { window.dataLayer ??= []; window.dataLayer.push({ event: name, ecommerce: params, event_id: eventId }); dispatched = true; }
  if (dispatched) sent.add(eventId);
}
export function safelyTrack(name: ShopEvent, params: Record<string, unknown> = {}, id?: string) { void trackShopEvent(name, params, id).catch(() => {}); }
