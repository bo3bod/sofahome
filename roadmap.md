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