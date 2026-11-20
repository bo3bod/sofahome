import { describe, expect, it } from 'vitest';
import { EMPTY_TRACKING, validateTracking, scriptSources, eventAllowed } from '../lib/trackingSettings';
describe('tracking settings', () => {
  it('validates Meta Pixel numeric IDs', () => { expect(() => validateTracking({ ...EMPTY_TRACKING, meta_id: 'abc', meta_enabled: true })).toThrow(); expect(validateTracking({ ...EMPTY_TRACKING, meta_id: '123456789', meta_enabled: true }).meta_id).toBe('123456789'); });
  it('validates GA4 measurement IDs', () => { expect(() => validateTracking({ ...EMPTY_TRACKING, ga4_id: 'UA-1234' })).toThrow(); expect(validateTracking({ ...EMPTY_TRACKING, ga4_id: 'g-1234abcd' }).ga4_id).toBe('G-1234ABCD'); });
  it('validates GTM container IDs', () => { expect(() => validateTracking({ ...EMPTY_TRACKING, gtm_id: 'G-ABCD' })).toThrow(); expect(validateTracking({ ...EMPTY_TRACKING, gtm_id: 'GTM-ABCD' }).gtm_id).toBe('GTM-ABCD'); });
  it('rejects direct integrations alongside GTM to prevent duplicate events', () => { expect(() => validateTracking({ ...EMPTY_TRACKING, gtm_id: 'GTM-ABCD', gtm_enabled: true, meta_id: '123456789', meta_enabled: true })).toThrow(); });
  it('rejects custom inline execution and untrusted scripts', () => { expect(() => scriptSources('<script>alert(1)</script>')).toThrow(); expect(() => scriptSources('<script src="https://evil.example/script.js"></script>')).toThrow(); expect(() => scriptSources('<img src=x onerror=alert(1)>')).toThrow(); });
  it('allows approved HTTPS HEAD/BODY script tags only', () => { expect(scriptSources('<script src="https://www.clarity.ms/tag/abc123" async></script>')).toEqual(['https://www.clarity.ms/tag/abc123']); });
  it('prevents transmissions in test mode', () => { expect(eventAllowed({ ...EMPTY_TRACKING, test_mode: true }, true)).toBe(false); expect(eventAllowed({ ...EMPTY_TRACKING, test_mode: false }, true)).toBe(true); });
  it('prevents transmissions without permission', () => { expect(eventAllowed({ ...EMPTY_TRACKING, test_mode: false }, false)).toBe(false); });
});
