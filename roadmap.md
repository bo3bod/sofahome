# Current fixes
- [ ] Resolve HTTP 530 by restoring the paused hosted database without deleting or changing application data, then verify existing-account login. Blocked: workspace Cloud credits are exhausted; resume requires adding Cloud credits.
- [x] Admin authentication: removed administrator account creation, retained only existing-account login, and preserved sessions across transient connection failures; browser verified one Connexion button and zero creation text, 2 tests pass.
- [ ] Verify real existing-account login and session persistence: hosted database is paused and requires the owner's approval to resume.
- [x] Automatically select each product's first available color on opening; 25 regression tests pass, real Luna opening→checkout retained BEIGE and its photo without manual color selection.
- [x] Hide review totals in product purchase summaries while retaining ratings/stars; separate the rating card from composition choices.
- [x] Add independent picture/price/size piece-count options per fabric color; 23 tests pass, signed-in admin saved/reloaded separate 1/2/3 options for two colors, storefront reset/price and checkout options verified on mobile/desktop; hidden fixture removed.
- [x] Save explicit color/name/image/fallback snapshots and display a zoomable color thumbnail beside the name in admin; trim/case-insensitive shared catalog matching preserves per-color pricing, recovers missing legacy photos by saved color index, and real Rouge Teracota/Orange Brique orders showed their exact current catalog images and names.
- [x] Preserve exact selected color images, including identical swatch labels, with a catalog-validated color index; signed-in admin rendered the selected second velour image, total 8490 MAD unchanged. Both test orders and temporary roles removed.
- [x] Repair Purchase cancellation by private-receipt navigation; persisted server response, bounded SDK wait and cross-tab destination deduplication verified. Owner reconfirmed registration semantics; 35 tests pass, real order called official Pixel Purchase once with 8490 MAD, no page errors.
- [ ] Verify Meta transmission/Events Manager receipt and published-domain behavior: no Meta browser transmission observed on localhost and no connected Meta account; requires provider access and publication/live-domain check.

# Checkout presentation
- [x] Per-product −/+ quantity stepper on every checkout row, increasing freely to the server's 99-piece cap and decreasing to one; 13 tests pass, real checkout flow at 390/320px raised 1→2 and lowered 2→1 with the total following (6.000→7.500 MAD) and no overflow.
- [x] Scroll to delivery information after four seconds, restore small header WhatsApp support, and allow reducing product quantities to one; 12 tests pass, real product flow at 390/1160px reduced 3→2→1, total updated to 6990 MAD and typed information stayed intact.
- [x] Scroll checkout to the top once after five seconds and hide WhatsApp only on checkout; 11 tests pass, real product-to-checkout flow verified at 390/1280px, WhatsApp returns on product pages and cart stays intact.
- [x] Match supplied checkout reference on mobile and desktop, with typed city and Adresse field; checked at 320, 390, 768 and 1280px without overflow.
- [x] Provide editable checkout logo and all checkout copy in existing administrator settings; signed-in save/reload and public readback verified, original text restored and temporary admin role removed.
- [x] Verify real product-to-checkout confirmation, typed city/address and successful order; exact test order deleted, 16 existing tracking/settings tests pass, preview build OK.

# Meta / GA4 audit
- [x] Owner confirmed the Pixel entered in admin is authoritative; saved GA4 action preserves it along with switches and GTM. GA4 saved successfully in the signed-in test.
- [x] Repair repeated initialization, per-destination deduplication, consent races and ecommerce item names; 24 regression tests pass.
- [x] Verify real successful and rejected orders, local zero-transmission mode, consent-region/unknown-region blocking, desktop/mobile and GA4 request responses. Both exact test orders and temporary role removed.
- [ ] Disable automatic history page views in GA4 Enhanced measurement: browser still observes provider-generated duplicates and a private-navigation hit despite the app guard; requires GA4 property administrator access.
- [ ] Verify Meta event transmission/receipt in Events Manager using the admin-configured Pixel; SDK loaded and received calls, but no browser event requests observed. No connected Meta account for receipt/restriction checks.
- [ ] Publish and verify the live domain after the remaining provider settings are corrected; no deployment performed in this audit.

# Tracking & Integrations
- [x] Add administrator settings for Meta Pixel, GA4, GTM, restricted HEAD/BODY scripts, toggles, validation and non-transmitting test mode.
- [x] Add consent-gated runtime, product views, successful cart additions and checkout starts without changing storefront design or order logic.
- [x] Verify signed-in administrator save/readback and mobile/desktop rendering; public table read denied, 15 tests pass, refusal blocks scripts. A real test order emitted AddToCart, InitiateCheckout and Purchase (4490 MAD server total) locally without provider scripts; both test orders removed by exact ID and settings restored disabled.
- [x] Owner chose no automatic banner: skip tracking in consent/unknown regions, with optional permanent preferences.
- [x] Owner chose successful order registration for Purchase (not paid revenue); wire only after server success with server-computed total and stable order event ID.
- [ ] Provider receipt: identifiers are now configured; Meta account remains unconnected and receipt/attribution in either provider interface is unverified. See the Meta / GA4 audit above.

# Security scan findings
- [x] Protect private notification settings while keeping the intentional public contact email and storefront customization available.
- [x] Restrict public offers to live offers, sections to active sections, and sliders to those assigned to active homepage sections; preserve existing administrator policies.
- [x] Twelve regression tests pass; anonymous direct settings access blocked, private fields absent from projection, live offers/active sections/assigned sliders verified in browser. Store and admin login render without runtime errors; basic scan has no findings, all four persisted findings marked fixed.
- [ ] Verify signed-in private settings read/save: requester has no matching administrator account for session minting; requires administrator sign-in in preview.

# Variant banner image
- [x] Add a separate optional image upload per color for the existing video block; retain gallery photos and existing videos without moving all variant images into the banner.
- [x] Three focused selection tests pass and preview build OK; real product gallery verified unchanged.
- [ ] Verify uploading/saving the new color banner and public readback: administrator sign-in required because the requester has no matching account for session minting.

# Review notifications
- [x] Add incoming-review sound/toast/browser alerts, account-scoped device-persistent unread counts beside Avis clients and in the header; clear fetched unread reviews on consulting the page without changing approval.
- [x] Eight focused notification and review-editing tests pass; administration login opens without runtime errors and preview build OK.
- [ ] Verify actual incoming review and badge clearing in signed-in admin: requester has no matching account for session minting; requires administrator sign-in in the preview. Android push delivery while the app is closed is not added by this browser Realtime alert feature.

# Review editing and reported error
- [x] Resolve the reported React hook import error; preview build OK and admin login opens without runtime errors.
- [x] Enable adding, replacing and removing review photos alongside text editing in admin; 11 focused tests pass, including joint text/photo persistence, removal and upload waiting.
- [ ] Verify review editing and saved photo readback with administrator access: no account matches the requesting user; requires administrator sign-in in the preview.

# Product page refinement
- [x] Move the compact rating summary above the purchase row without changing the order button dimensions.
- [x] Add product rating summary using real approved reviews; two calculation tests pass, desktop/mobile empty state and customer-review navigation verified, no horizontal overflow.
- [x] Red FAQ arrows, removed Modèle label, aligned quantity with cart button and added per-product Image des dimensions upload/display; cart and layout verified at 320px, 390px and 1280px, seven tests pass.
- [ ] Verify saving/replacing the dimensions image in the signed-in admin form: session minting found no account matching the requester; requires administrator sign-in. No illustration was assigned to unrelated products.
- [x] Expand specifications by default and add multiple customer photo selection, compression, upload and pending-review persistence; ten tests pass and desktop/mobile preview selection/removal verified without inventing a review.
- [ ] Verify a real photo review through upload, admin approval and public readback: requires a genuine customer review and admin approval; no fabricated review was submitted.
- [x] Add six French product FAQs with registered placement controls; seven layout tests pass and real-product accordion open/close verified at 390px and 1280px, without overflow or runtime errors.
- [x] Place videos between specifications and description; place reviews after description and recommendations last.
- [x] Remove the delivery note below the cart button; show unmarked benefits in one mobile row and a ten-year warranty.
- [x] Verify product ordering, mobile/desktop rendering and video playback: seven tests pass; Nuvia video plays automatically without controls at 390px and 1280px; recommendations verified last on an available related-product page.

# Image loading performance
- [x] Optimize 139 existing public storefront images with immutable CDN display/thumbnail copies; original files and records unchanged, display payload reduced 84% in aggregate.
- [x] Prioritize visible images, avoid hidden slider/hover media downloads, and remove homepage's all-data loading gate; six tests and mobile/desktop product navigation with thumbnail selection verified.

# Homepage reviews
- [x] Recreate the premium review reference with real statistics, carousel controls, photo lightbox and all-reviews view; five tests pass, real seven-review list and photo navigation verified at 1280px, layouts checked at 320px, 390px and 768px without overflow or runtime errors.
- [x] Add editing of genuine existing reviews in the admin, preserving customer submission, approval, hiding and deletion flows.
- [ ] Verify saving an edited review through signed-in admin and public readback: requester has no matching app account for session minting; requires administrator sign-in. No genuine customer review was altered for testing.
- [x] Add Avis clients to the existing home-section builder and append the section to the saved homepage; verify approved-only filtering, real review display, product navigation, and mobile rendering.
- [ ] Verify adding and reordering from the signed-in admin UI: session minting failed because the requesting user has no matching app account; requires an administrator signed in to the preview.

# Android domain update
- [x] Confirm checked-in manager name, unchanged application ID, canonical HTTPS entry URL, existing push presentation options, and same-origin Android navigation allowance.
- [ ] Inspect the actual installed APK, original Android project, version code, and signing certificate: APK and native source/signing environment are not available in the mounted files.
- [ ] Build and verify an in-place Android update with a compatible signing key; preserve Firebase configuration and increment version code in the original project. Requires original Android build/signing environment; no APK has been built.
- [ ] Verify on-device startup, login restoration or re-login on the new origin, and native notification navigation after the update; requires the compatible APK and an Android device.

# Branding update
# Notification navigation
- [x] Read existing order_id push payload before authentication restores; preserve Firebase and sound configuration.
- [x] Open exact order details in the existing Orders view, with safe list fallback.
- [x] Test closed/background/open lifecycle simulations, authentication waits, direct UUID lookup, and missing-order fallback; 34 tests pass.
- [ ] Validate actual Android notification taps in all three states and signed-in details: requires an administrator signed in to the preview and a registered Android device.

- [x] Update visible branding, manager name, official domain, and mobile screens.
- [x] Audit page titles and notification titles; no authored email templates exist in this project.
- [x] Verify storefront, desktop/mobile login and loading screens; 25 tests pass; no data or Firebase resources changed.
- [ ] Verify signed-in dashboard and real-device push delivery: requires an administrator signed in to the preview and a registered Android device.
- [ ] Apply native display name to installed Android app: requires a new native release; this project contains configuration, not an Android release package.
# Fabric swatch framing
- [x] Fabric color photos fill their swatch frame at the photo's own proportions: frame adapts to the image, no cropping and no white bands. Verified at 390px and 1280px on square (1254x1254) and non-square (214x166) swatches; 5 selection/banner tests pass; build OK.
# Order notes, shipping and delivery staff
- [x] Note + shipping fee on every order (fee added to total, named line on prints/documents); livreur/commercial list and selection on delivery notes. 5 rule tests pass, typecheck OK.
- [ ] Check the new fields in the signed-in admin: requires an administrator signed in to the preview.
