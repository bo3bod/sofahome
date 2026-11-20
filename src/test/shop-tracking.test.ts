import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('../lib/consent', () => ({ canTrack: vi.fn().mockResolvedValue(true) }));
import { canTrack } from '../lib/consent';
import { setTrackingSettings, trackShopEvent } from '../lib/shopTracking';
import { EMPTY_TRACKING } from '../lib/trackingSettings';
describe('shop tracking', () => {
 beforeEach(() => { vi.mocked(canTrack).mockResolvedValue(true); document.querySelectorAll('script[data-sofa-tracking]').forEach(el => el.remove()); delete window.fbq; window.dataLayer = []; setTrackingSettings({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true, test_mode: false }); });
 it('sends an outcome only once with a stable event ID', async () => { await trackShopEvent('Purchase', { currency: 'MAD', value: 3000 }, 'order-test-unique'); await trackShopEvent('Purchase', { currency: 'MAD', value: 3000 }, 'order-test-unique'); const purchases = window.fbq?.queue.filter(args => args[1] === 'Purchase') ?? []; expect(purchases).toHaveLength(1); expect(purchases[0]?.[2]).toEqual({ currency: 'MAD', value: 3000 }); expect(purchases[0]?.[3]).toEqual({ eventID: 'order-test-unique' }); });
 it('does not load Meta or send events when consent is denied', async () => { vi.mocked(canTrack).mockResolvedValue(false); await trackShopEvent('AddToCart', {}, 'denied-event'); expect(window.fbq).toBeUndefined(); expect(document.querySelector('script[data-sofa-tracking]')).toBeNull(); });
 it('test mode does not load tracking providers', async () => { setTrackingSettings({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true }); await trackShopEvent('PageView', {}, 'test-local'); expect(window.fbq).toBeUndefined(); expect(document.querySelector('script[data-sofa-tracking]')).toBeNull(); });
 it('keeps an event when navigation restores equivalent settings during consent lookup', async () => { const outcome = trackShopEvent('Purchase', { currency: 'MAD', value: 4490 }, 'navigation-order'); setTrackingSettings({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true, test_mode: false }); await outcome; expect(window.fbq?.queue.some(args => args[1] === 'Purchase')).toBe(true); });
});
