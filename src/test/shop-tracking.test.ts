import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('../lib/consent', () => ({ canTrack: vi.fn().mockResolvedValue(true), readChoice: vi.fn().mockReturnValue(null) }));
import { canTrack, readChoice } from '../lib/consent';
import { guardTrackingNavigation, initGoogle, loadTrackingScript, setTrackingSettings, trackShopEvent, trackConfirmedPurchase } from '../lib/shopTracking';
import { EMPTY_TRACKING } from '../lib/trackingSettings';
describe('shop tracking', () => {
 beforeEach(() => { vi.mocked(canTrack).mockResolvedValue(true); vi.mocked(readChoice).mockReturnValue(null); document.querySelectorAll('script').forEach(el => el.remove()); delete window.fbq; delete window.gtag; window.dataLayer = []; sessionStorage.clear(); localStorage.clear(); window.history.replaceState({}, '', '/'); setTrackingSettings({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true, test_mode: false }); });
 it('sends an outcome only once with a stable event ID', async () => { await trackShopEvent('Purchase', { currency: 'MAD', value: 3000 }, 'order-test-unique'); await trackShopEvent('Purchase', { currency: 'MAD', value: 3000 }, 'order-test-unique'); const purchases = window.fbq?.queue.filter(args => args[2] === 'Purchase') ?? []; expect(purchases).toHaveLength(1); expect(purchases[0]?.[3]).toMatchObject({ currency: 'MAD', value: 3000 }); expect(purchases[0]?.[4]).toEqual({ eventID: 'order-test-unique' }); });
 it('does not load Meta or send events when consent is denied', async () => { vi.mocked(canTrack).mockResolvedValue(false); await trackShopEvent('AddToCart', {}, 'denied-event'); expect(window.fbq).toBeUndefined(); expect(document.querySelector('script[data-sofa-tracking]')).toBeNull(); });
 it('test mode does not load tracking providers', async () => { setTrackingSettings({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true }); await trackShopEvent('PageView', {}, 'test-local'); expect(window.fbq).toBeUndefined(); expect(document.querySelector('script[data-sofa-tracking]')).toBeNull(); });
 it('keeps an event when navigation restores equivalent settings during consent lookup', async () => { const outcome = trackShopEvent('Purchase', { currency: 'MAD', value: 4490 }, 'navigation-order'); setTrackingSettings({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true, test_mode: false }); await outcome; expect(window.fbq?.queue.some(args => args[2] === 'Purchase')).toBe(true); });
 it('sends all five GA4 event names with MAD and named ecommerce items', async () => {
   setTrackingSettings({ ...EMPTY_TRACKING, ga4_enabled: true, ga4_id: 'G-AUDIT123', test_mode: false });
   for (const name of ['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Purchase'] as const) await trackShopEvent(name, { currency: 'MAD', value: 6000, transaction_id: 'order-123', items: [{ item_id: 'sofa', item_name: 'Canapé', quantity: 2, price: 3000 }] }, `ga-${name}`);
   const events = (window.dataLayer ?? []).map(args => Array.from(args as ArrayLike<unknown>)).filter(args => args[0] === 'event');
   expect(events.map(args => args[1])).toEqual(['page_view', 'view_item', 'add_to_cart', 'begin_checkout', 'purchase']);
   expect(events[4]?.[2]).toMatchObject({ currency: 'MAD', value: 6000, transaction_id: 'order-123', items: [{ item_id: 'sofa', item_name: 'Canapé', quantity: 2, price: 3000 }] });
 });
 it('initializes GA4 only once on repeated synchronization', () => { initGoogle('G-ONCE123'); initGoogle('G-ONCE123'); expect((window.dataLayer ?? []).map(a => Array.from(a as ArrayLike<unknown>)).filter(a => a[0] === 'config')).toHaveLength(1); expect(document.scripts).toHaveLength(1); });
 it('reuses a script installed outside this runtime', () => { const script = document.createElement('script'); script.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.appendChild(script); loadTrackingScript(script.src); expect(document.scripts).toHaveLength(1); });
 it('deduplicates each destination independently when a purpose is later permitted', async () => {
   setTrackingSettings({ ...EMPTY_TRACKING, meta_enabled: true, meta_id: '1697203535474283', ga4_enabled: true, ga4_id: 'G-DEST123', test_mode: false });
   vi.mocked(canTrack).mockImplementation(async purpose => purpose === 'analytics');
   await trackShopEvent('PageView', {}, 'shared-page');
   vi.mocked(canTrack).mockResolvedValue(true);
   await trackShopEvent('PageView', {}, 'shared-page');
   expect(window.fbq?.queue.filter(a => a[2] === 'PageView')).toHaveLength(1);
   expect((window.dataLayer ?? []).map(a => Array.from(a as ArrayLike<unknown>)).filter(a => a[1] === 'page_view')).toHaveLength(1);
 });
 it('test mode deduplicates local Purchase without loading either provider', async () => {
   setTrackingSettings({ ...EMPTY_TRACKING, meta_enabled: true, meta_id: '1697203535474283', ga4_enabled: true, ga4_id: 'G-LOCAL123', test_mode: true });
   const listener = vi.fn(); window.addEventListener('tracking-test', listener);
   await trackShopEvent('Purchase', {}, 'local-order'); await trackShopEvent('Purchase', {}, 'local-order');
   expect(listener).toHaveBeenCalledTimes(1); expect(document.scripts).toHaveLength(0);
   window.removeEventListener('tracking-test', listener);
 });
 it('blocks refusal arriving while permission checks are pending', async () => { const event = trackShopEvent('AddToCart', {}, 'pending-denial'); vi.mocked(readChoice).mockReturnValue('denied'); await event; expect(window.fbq).toBeUndefined(); });
 it('never loads tags or sends events on private order or admin URLs', async () => { for (const path of ['/admin/orders', '/suivi/order-secret', '/thank-you']) { window.history.replaceState({}, '', path); await trackShopEvent('PageView', {}, path); } expect(document.scripts).toHaveLength(0); expect(window.fbq).toBeUndefined(); });
 it('blocks Google automatic hits before navigating to a private receipt', () => { setTrackingSettings({ ...EMPTY_TRACKING, ga4_enabled: true, ga4_id: 'G-PRIVATE123', test_mode: false }); initGoogle('G-PRIVATE123'); guardTrackingNavigation('/thank-you'); expect((window as unknown as Record<string,unknown>)['ga-disable-G-PRIVATE123']).toBe(true); guardTrackingNavigation('/'); expect((window as unknown as Record<string,unknown>)['ga-disable-G-PRIVATE123']).toBe(false); });
 it('keeps GTM exclusive even for an invalid mixed runtime configuration', async () => { setTrackingSettings({ ...EMPTY_TRACKING, gtm_enabled: true, gtm_id: 'GTM-AUDIT123', meta_enabled: true, meta_id: '1697203535474283', ga4_enabled: true, ga4_id: 'G-AUDIT123', test_mode: false }); await trackShopEvent('AddToCart', { currency: 'MAD', value: 3000 }, 'gtm-cart'); expect(window.fbq).toBeUndefined(); expect(document.scripts).toHaveLength(0); expect(window.dataLayer).toEqual([ { ecommerce: null }, expect.objectContaining({ event: 'AddToCart', ecommerce: { currency: 'MAD', value: 3000 } }) ]); });
 it('keeps Purchase deduplication across a new tab and module remount', async () => {
   await trackShopEvent('Purchase', { currency: 'MAD', value: 4490 }, 'persisted-order');
   sessionStorage.clear(); delete window.fbq;
   vi.resetModules();
   const fresh = await import('../lib/shopTracking');
   fresh.setTrackingSettings({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true, test_mode: false });
   await fresh.trackShopEvent('Purchase', { currency: 'MAD', value: 4490 }, 'persisted-order');
   expect(window.fbq).toBeUndefined();
 });
 it('rejects cancelled, pending, failed and invalid order responses', async () => {
   for (const status of ['cancelled', 'pending', 'failed', 'invalid']) await trackConfirmedPurchase({ id: '00000000-0000-0000-0000-000000000001', status, total: 4490, items: [{ product_id: 'sofa', title: 'Canapé', qty: 1, price: 4490 }] });
   expect(window.fbq).toBeUndefined(); expect(document.scripts).toHaveLength(0);
 });
 it('waits for Purchase consent and SDK processing before private receipt navigation', async () => {
   let permit: ((value: boolean) => void) | undefined;
   const permission = new Promise<boolean>(resolve => { permit = resolve; });
   vi.mocked(canTrack).mockReturnValue(permission);
   const result = trackConfirmedPurchase({ id: '00000000-0000-0000-0000-000000000002', status: 'new', total: 4490, items: [{ product_id: 'sofa', title: 'Canapé', qty: 1, price: 4490 }] });
   expect(window.fbq).toBeUndefined(); permit?.(true);
   await vi.waitFor(() => expect(document.querySelector('script[data-sofa-tracking]')).not.toBeNull());
   expect(window.fbq?.queue.find(a => a[2] === 'Purchase')?.[3]).toMatchObject({ currency: 'MAD', value: 4490 });
   document.querySelector('script[data-sofa-tracking]')?.dispatchEvent(new Event('load'));
   await result;
   guardTrackingNavigation('/thank-you');
   expect(window.fbq?.queue.filter(a => a[2] === 'Purchase')).toHaveLength(1);
 });
});
