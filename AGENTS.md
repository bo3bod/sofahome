<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Project rules
- Checkout presentation and editable copy live in settings.theme.checkout, exposed through the existing public settings projection; preserve order submission and server pricing independently of presentation.
- Checkout keeps the cart on exit: rows link to their product page, the summary button opens that product's category (fallback products section); labels editable. Every order row carries its own −/+ quantity stepper up to the server's 99-piece cap.
- Tracking configuration uses a separate admin-RLS table and public fixed-field RPC; its database trigger and shared client validator permit only approved external script tags to avoid arbitrary executable HTML.
- One root tracking runtime gates every tag/event through the shared consent module, suppresses private/admin URLs and keeps GTM exclusive of direct tags; Purchase fires only after createOrder succeeds using its server-computed total and stable order event ID.
- Tracking deduplication is destination-specific, with persistent cross-tab Purchase markers (legacy session markers retained); saved measurement destinations are applied only by a role-checked server function without returning secret values.
- Checkout awaits consent-gated trackConfirmedPurchase from the persisted order response and a bounded SDK queue flush before private-receipt navigation, preventing cancellation by receipt privacy guards.
- Storefront reads go through `src/lib/data.ts` hooks with the browser client; admin writes use the same client guarded by RLS `has_role(admin)` — no separate admin API needed.
- Public settings use the fixed-field storefront_settings RPC; private settings use a separate short-lived admin query cache under existing admin RLS, so notification details cannot leak through storefront reads. Public offers are live-only, homepage sections active-only, and sliders must belong to an active slider section; admin ALL policies preserve management of hidden records.
- Orders are created only via the `createOrder` server function, which recomputes prices server-side (`src/lib/pricing.ts`) so clients can't set totals.
- Order item appearance stores versioned color/name/image/real-ID and product-fallback snapshots in items via orderVariantSnapshot; admin uses these immutable fields and only unambiguous catalog matches for legacy records, with a separate zoomable thumbnail component.
- The `media` bucket is private (workspace blocks public buckets); uploads store long-lived signed URLs in jsonb columns.
- Storefront images use StoreImage with immutable CDN display/thumbnail derivatives keyed to original media paths; retain original uploads and fall back to them on errors so product records and private storage stay unchanged.
- Site colors live in the `settings` row and are applied as CSS variables in `SiteLayout`; components use the `header`/`brand`/`price` tokens, never hardcoded colors.
- `/admin` is a client-only layout that shows its own login; the first account to sign up becomes admin via a DB trigger.
- Customer reviews are inserted directly by anonymous visitors with `approved=false` (RLS-enforced) and only appear after admin approval in `/admin/reviews`.
- Admin review alerts subscribe once under confirmed admin access with RLS; unread markers are device-local and account-scoped, acknowledge only fetched reviews on consulting Avis clients, and never modify moderation status.
- Admin review edits persist text and ordered photo URLs together under existing RLS, reusing the private-media uploader and waiting for uploads before saving to avoid losing new photos.
- Product-page rating summaries use productRating to count and average only the current product's approved reviews, with an explicit empty state instead of invented social proof.
- Product selection defaults and color indexes share productSelection tests so checked swatches, per-color pieces and order snapshots resolve the same catalog entry.
- Per-color piece_options in fabrics JSON override the shared piece group through productVariantGroups for both UI and server pricing; absent options preserve legacy behavior, color changes reset piece selection, and order snapshots retain the chosen color-piece image.
- Product-page review cards remain in ProductReviews so the responsive grid retains the existing filtering, rating details, photo links, and submission workflow.
- Product review photos are compressed locally and uploaded through a bounded JPEG-only server function scoped to an active product; the browser still inserts the pending review under RLS, without granting anonymous access to the media bucket.
- Homepage reviews use the existing home-section builder ordering and review hook, explicitly filter approved reviews even in admin sessions, and retain reviews when the product is unavailable without linking to an inaccessible product.
- Homepage reviews use manual Embla navigation across screen sizes (three cards on desktop), shared cards and a photo lightbox; statistics derive only from approved records and purchase badges require an order link.
- Review photos share a manual Embla carousel with arrows/counter and isolated touch/mouse gestures on home and product cards, keeping photo navigation independent of the parent review carousel.
- Favorites are device-local (localStorage via `src/lib/favorites.tsx`); no customer accounts exist.
- Product page section order/visibility comes from `settings.product_layout` via `src/lib/productLayout.ts`; new product-page blocks must be registered there so the admin can place them.
- Product videos render in a separate registered layout block; normalization upgrades pre-video layouts once while preserving subsequent admin ordering and visibility.
- The registered video block also accepts an explicit per-color banner_image_url in fabrics JSON; ordinary color gallery photos never enter that block, so only the selected color's assigned banner image appears there.
- Product FAQs use a shared accordion registered in the product layout; insert it before recommendations once for older layouts and preserve later admin positioning and visibility.
- Product dimensions illustrations use the optional per-product dimensions_image_url field and existing single-image admin uploader; display inside the purchase block and never reuse another product's illustration automatically.
- Storefront home and product-section navigation uses hash-aware TanStack Links so only the matching destination is active, including after history navigation.
- Admin login email changes use an authenticated server function scoped to the caller, with a database admin-role check and current-password verification before the privileged update; this avoids requiring email delivery without opening account takeover paths.
- Camera try-on captures are composed locally from the camera crop and transformed product image, using the same single visibility opacity and normal source-over compositing as the preview; photos are never uploaded and object URLs and camera tracks are released on close.
- Branding changes affect display names and public website links only; preserve native app IDs, storage keys, asset references, database identifiers, and Firebase resources so installed apps and saved data remain compatible.
- Shared manager display metadata lives in `src/lib/brand.ts`; every admin content route defines its own head via `managerHead` to keep titles consistent without changing route identities.
- Native notification listeners mount once outside the admin authentication branches; queue a validated order UUID until admin access restores and open the existing details sheet via `/admin/orders?order_id=…`, fetching by ID under existing RLS rather than depending on paginated list membership.
- Delivery notes and invoices link to existing orders via documents.order_id (no re-entry); documents.print_count drives automatic DUPLICATA marking after the first print, resettable by the admin.
- Delivery-note/invoice DUPLICATA removal requires a 4-digit admin PIN verified in the database (reset_document_duplicate); print history per order+kind survives deletion so recreated documents stay DUPLICATA.
- Order shipping is an admin-set `orders.shipping` fee folded into `orders.total` via `totalWithShipping`, and becomes a named "Frais de livraison" line in prints and documents so totals stay line-derived; delivery notes snapshot the chosen livreur/commercial name+phone from the admin-only `staff_members` list so later staff edits never alter issued documents.
