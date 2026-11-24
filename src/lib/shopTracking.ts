import { canTrack, readChoice } from './consent';
import { EMPTY_TRACKING, type TrackingSettings, type ShopEvent } from './trackingSettings';
type Pixel = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; push?: Pixel; loaded: boolean; version: string; getState?: () => { pixels?: { id: string }[] } };
declare global { interface Window { fbq?: Pixel; _fbq?: Pixel; dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }
let settings: TrackingSettings = EMPTY_TRACKING;
const pixelIds = new Set<string>();
const googleIds = new Set<string>();
const sent = new Set<string>();
export function setTrackingSettings(s: TrackingSettings) { settings = s; }
export function privateTrackingPath(path: string) { return /^\/(?:admin|suivi)(?:\/|$)/.test(path) || path === '/thank-you'; }
export function guardTrackingNavigation(path: string) {
  const blocked = privateTrackingPath(path) || settings.test_mode || readChoice('analytics') === 'denied';
  for (const id of googleIds) (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = blocked;
  if (privateTrackingPath(path) || settings.test_mode || readChoice('advertising') === 'denied') window.fbq?.('consent', 'revoke');
}
export function googleTag(...args: unknown[]) {
  window.dataLayer ??= [];
  window.gtag ??= function () { window.dataLayer?.push(arguments); };
  window.gtag(...args);
}
function hasScript(src: string) { return Array.from(document.scripts).some(el => el.src === src); }
export function loadTrackingScript(src: string, body = false) {
  if (hasScript(src)) return;
  const script = document.createElement('script'); script.async = true; script.src = src; script.dataset['sofaTracking'] = 'true';
  script.onerror = () => window.dispatchEvent(new CustomEvent('tracking-status', { detail: { source: new URL(src).hostname, status: 'Erreur de chargement' } }));
  script.onload = () => { script.dataset['sofaTrackingLoaded'] = 'true'; window.dispatchEvent(new CustomEvent('tracking-status', { detail: { source: new URL(src).hostname, status: 'Script chargé — réception non vérifiée' } })); };
  (body ? document.body : document.head).appendChild(script);
}
export function initPixel(id: string) {
  if (!window.fbq) {
    pixelIds.clear();
    const fbq: Pixel = Object.assign((...args: unknown[]) => { if (fbq.callMethod) fbq.callMethod.apply(fbq, args); else fbq.queue.push(args); }, { queue: [] as unknown[][], loaded: true, version: '2.0' });
    fbq.push = fbq; window.fbq = fbq; window._fbq ??= fbq;
  }
  window.fbq('consent', 'grant');
  const known = window.fbq.getState?.().pixels?.some(p => p.id === id) || window.fbq.queue?.some(args => args[0] === 'init' && args[1] === id);
  if (!known && !pixelIds.has(id)) {
    window.fbq('set', 'autoConfig', false, id);
    window.fbq('init', id, {}, { agent: 'lovable' });
  }
  pixelIds.add(id);
  loadTrackingScript('https://connect.facebook.net/en_US/fbevents.js');
}
export function initGoogle(id: string) {
  const src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  // Reuse independently installed tags. Never configure automatic page views.
  if (!googleIds.has(id)) {
    googleTag('set', 'developer_id.dZjgwMW', true);
    if (!hasScript(src)) {
      googleTag('js', new Date());
      googleTag('config', id, { send_page_view: false, page_location: location.origin + location.pathname, page_referrer: location.origin + '/' });
    }
    googleIds.add(id);
  }
  loadTrackingScript(src);
}
function alreadySent(key: string, purchase: boolean) {
  if (sent.has(key)) return true;
  try { return purchase && (localStorage.getItem(`sofa:tracking:${key}`) === 'sent' || sessionStorage.getItem(`sofa:tracking:${key}`) === 'sent'); } catch { return false; }
}
function remember(key: string, purchase: boolean) {
  sent.add(key);
  if (purchase) try { localStorage.setItem(`sofa:tracking:${key}`, 'sent'); sessionStorage.setItem(`sofa:tracking:${key}`, 'sent'); } catch { /* In-memory dedupe remains available. */ }
}
// No customer data, queries or private referrers are included.
export async function trackShopEvent(name: ShopEvent, params: Record<string, unknown> = {}, id?: string) {
  if (privateTrackingPath(location.pathname)) return;
  const current = settings;
  const snapshot = JSON.stringify(current);
  const [adsAllowed, analyticsAllowed] = await Promise.all([canTrack('advertising'), canTrack('analytics')]);
  if (snapshot !== JSON.stringify(settings) || privateTrackingPath(location.pathname)) return;
  // Refusal/GPC during a pending lookup must override its earlier result.
  const ads = adsAllowed && readChoice('advertising') !== 'denied';
  const analytics = analyticsAllowed && readChoice('analytics') !== 'denied';
  const eventId = id ?? crypto.randomUUID();
  const purchase = name === 'Purchase';
  if (current.test_mode) {
    const key = `local:${name}:${eventId}`;
    if (!alreadySent(key, false)) { remember(key, false); window.dispatchEvent(new CustomEvent('tracking-test', { detail: { event: name, params, eventId, advertising: ads, analytics } })); }
    return;
  }
  const base = `${name}:${eventId}`;
  const safePage = { page_location: location.origin + location.pathname, page_referrer: location.origin + '/', page_path: location.pathname };
  if (!current.gtm_enabled && current.meta_enabled && ads) {
    const key = `meta:${current.meta_id}:${base}`;
    if (!alreadySent(key, purchase)) {
      initPixel(current.meta_id);
      const items = params['items'] as { item_id: string; quantity?: number; price?: number }[] | undefined;
      const meta = { ...params, ...(items ? { contents: items.map(i => ({ id: i.item_id, quantity: i.quantity ?? 1, item_price: i.price })), content_type: 'product' } : {}), ...safePage };
      window.fbq?.('trackSingle', current.meta_id, name, meta, { eventID: eventId });
      remember(key, purchase);
    }
  }
  if (!current.gtm_enabled && current.ga4_enabled && analytics) {
    const key = `ga4:${current.ga4_id}:${base}`;
    if (!alreadySent(key, purchase)) {
      initGoogle(current.ga4_id);
      const map = { PageView: 'page_view', ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' };
      googleTag('event', map[name], { ...params, ...safePage, send_to: current.ga4_id });
      remember(key, purchase);
    }
  }
  if (current.gtm_enabled && ads && analytics) {
    const key = `gtm:${current.gtm_id}:${base}`;
    if (!alreadySent(key, purchase)) {
      window.dataLayer ??= [];
      window.dataLayer.push({ ecommerce: null });
      window.dataLayer.push({ event: name, ecommerce: params, event_id: eventId, ...safePage });
      remember(key, purchase);
    }
  }
}
export function safelyTrack(name: ShopEvent, params: Record<string, unknown> = {}, id?: string) { void trackShopEvent(name, params, id).catch(() => {}); }

type ConfirmedOrder = {
  id: string;
  status: string;
  total: number;
  items: { product_id: string; title: string; price: number; qty: number }[];
};

/** Only call with the persisted createOrder response, never cart/form data. */
export async function trackConfirmedPurchase(order: ConfirmedOrder): Promise<void> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(order.id) ||
      !['new', 'confirmed', 'packed', 'shipped', 'delivered'].includes(order.status) ||
      typeof order.total !== 'number' || !Number.isFinite(order.total) || order.total < 0 || !order.items.length) return;
  await trackShopEvent('Purchase', {
    content_ids: order.items.map(i => i.product_id), currency: 'MAD', value: order.total,
    transaction_id: order.id,
    items: order.items.map(i => ({ item_id: i.product_id, item_name: i.title, price: i.price, quantity: i.qty })),
  }, `order:${order.id}`);
  // Let the SDK consume its queue before the private receipt revokes/unloads tags.
  // A blocked/slow provider must never leave the customer stuck in checkout.
  if (settings.test_mode) return;
  const pending = Array.from(document.querySelectorAll<HTMLScriptElement>('script[data-sofa-tracking]'))
    .filter(script => script.dataset['sofaTrackingLoaded'] !== 'true');
  await Promise.all(pending.map(script => new Promise<void>(resolve => {
    const done = () => { clearTimeout(timer); script.removeEventListener('load', done); script.removeEventListener('error', done); resolve(); };
    const timer = setTimeout(done, 2500);
    script.addEventListener('load', done, { once: true }); script.addEventListener('error', done, { once: true });
  })));
}
