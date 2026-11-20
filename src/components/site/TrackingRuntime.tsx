import { useEffect, useRef } from 'react';
import { useLocation, useRouter } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { db, useProducts, useOffers, isOfferLive } from '@/lib/data';
import { useCart } from '@/lib/cart';
import { canTrack, onConsentChange } from '@/lib/consent';
import { EMPTY_TRACKING, scriptSources, validateTracking, type TrackingSettings } from '@/lib/trackingSettings';
import { googleTag, guardTrackingNavigation, initGoogle, loadTrackingScript, privateTrackingPath, safelyTrack, setTrackingSettings } from '@/lib/shopTracking';
export function TrackingRuntime() {
  const { pathname } = useLocation();
  const router = useRouter();
  const admin = pathname.startsWith('/admin');
  const { data } = useQuery<TrackingSettings | null>({ queryKey: ['tracking', 'public'], enabled: !admin, queryFn: async () => { const r = await db.rpc('storefront_tracking_settings'); if (r.error) throw r.error; return r.data; }, refetchInterval: 60000 });
  const { data: products } = useProducts();
  const { data: offers } = useOffers();
  const cart = useCart();
  const signature = useRef('');
  const visit = useRef({ path: '', id: '' });
  useEffect(() => router.subscribe('onBeforeNavigate', event => guardTrackingNavigation(event.toLocation.pathname)), [router]);
  useEffect(() => {
    if (privateTrackingPath(pathname)) { window.fbq?.('consent', 'revoke'); setTrackingSettings(EMPTY_TRACKING); if (document.querySelector('script[data-sofa-tracking]')) location.reload(); return; }
    let s: TrackingSettings;
    try { s = validateTracking(data ?? EMPTY_TRACKING); } catch { return; }
    const next = JSON.stringify(s);
    if (signature.current && signature.current !== next && document.querySelector('script[data-sofa-tracking]')) { location.reload(); return; }
    signature.current = next; setTrackingSettings(s); guardTrackingNavigation(pathname);
    if (visit.current.path !== pathname) visit.current = { path: pathname, id: crypto.randomUUID() };
    let active = true;
    const sync = async () => {
      const [ads, analytics] = await Promise.all([canTrack('advertising'), canTrack('analytics')]);
      if (!active) return;
      googleTag('consent', 'update', { analytics_storage: analytics ? 'granted' : 'denied', ad_storage: ads ? 'granted' : 'denied', ad_user_data: ads ? 'granted' : 'denied', ad_personalization: ads ? 'granted' : 'denied' });
      window.fbq?.('consent', ads && s.meta_enabled && !s.test_mode ? 'grant' : 'revoke');
      if (!ads || !analytics) {
        // Third-party scripts cannot reliably be unloaded; withdrawal reloads into a denied state.
        if (document.querySelector('script[data-sofa-tracking]') && ((s.gtm_enabled || s.custom_enabled) || (!analytics && s.ga4_enabled))) { location.reload(); return; }
      }
      if (!s.test_mode) {
        if (s.ga4_enabled && analytics) initGoogle(s.ga4_id);
        if (s.gtm_enabled && ads && analytics) { window.dataLayer ??= []; if (!document.querySelector('script[data-sofa-tracking][src*="gtm.js"]')) window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); loadTrackingScript(`https://www.googletagmanager.com/gtm.js?id=${s.gtm_id}`); }
        if (s.custom_enabled && ads && analytics) { scriptSources(s.custom_head).forEach(src => loadTrackingScript(src)); scriptSources(s.custom_body).forEach(src => loadTrackingScript(src, true)); }
      }
      // Never expose private order tracking/receipt URLs to tracking providers.
      if (!pathname.startsWith('/suivi') && pathname !== '/thank-you') {
        safelyTrack('PageView', {}, visit.current.id);
        const slug = pathname.startsWith('/product/') ? decodeURIComponent(pathname.slice(9)) : '';
        const product = products?.find(p => p.slug === slug && p.active);
        if (product && offers) {
          const price = offers.find(o => o.product_id === product.id && isOfferLive(o))?.price ?? product.price;
          safelyTrack('ViewContent', { content_ids: [product.id], content_type: 'product', currency: 'MAD', value: price, items: [{ item_id: product.id, item_name: product.title, price, quantity: 1 }] }, `${visit.current.id}:view`);
        }
        if (pathname === '/checkout' && cart.items.length && data) safelyTrack('InitiateCheckout', { content_ids: cart.items.map(i => i.product_id), currency: 'MAD', value: cart.total, num_items: cart.count, items: cart.items.map(i => ({ item_id: i.product_id, item_name: i.title, price: i.price, quantity: i.qty })) }, `${visit.current.id}:checkout`);
      }
    };
    void sync().catch(() => {});
    const unsub = onConsentChange(() => { guardTrackingNavigation(pathname); void sync().catch(() => {}); });
    return () => { active = false; unsub(); };
  }, [data, pathname, admin, products, offers, cart.items, cart.total, cart.count]);
  return null;
}
