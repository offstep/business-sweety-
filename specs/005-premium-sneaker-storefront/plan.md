# Implementation Plan: Refonte premium du storefront Sweety Business

**Branch**: `design/005-premium-sneaker-storefront`  
**Spec**: [spec.md](./spec.md)

## Summary

Redesign the public storefront using the supplied luxury dark/cream reference. The catalogue becomes the equivalent of the reference's image inspiration grid. Preserve real products and all existing commerce behavior.

## Confirmed architecture

- Public storefront: `public/storefront.html`.
- React wrapper: `src/components/StorefrontFrame.jsx`.
- Public Supabase configuration: `public/storefront-config.js`.
- Admin and dynamic content management: React pages under `src/pages/admin/`; storefront renders `home_sections`.
- Existing verification: `scripts/verify-storefront.mjs`, `scripts/verify.mjs`, Node tests.
- Checkout feature contract: `specs/003-guest-checkout-delivery-zones/`.

## Implementation approach

1. Preserve the standalone storefront and module boundaries; avoid a framework migration.
2. Establish reusable CSS design tokens for espresso, black, cream, warm beige, borders, shadows, radii and typography.
3. Restyle the header, hero, navigation, section headings, category chips, product cards, product detail, cart, dialogs, footer and mobile navigation consistently.
4. Make the main catalogue grid the visual focal point, translating the reference's photo grid into actual product cards.
5. Preserve the existing product rendering functions and data contract wherever possible; change presentation and markup only when needed.
6. Keep category chips, search, filters, sizes, color variants, availability, favourites and cart wired to existing state and Supabase results.
7. Keep dynamic homepage sections and admin-managed content compatible; avoid duplicate catalogue/collection sections when a dynamic section already suppresses the static counterpart.
8. Preserve checkout and backend semantics. Do not change order payloads, payment options, delivery-zone rows or Edge Functions as part of this visual feature.
9. Update `StorefrontFrame.jsx` cache-bust token after the storefront changes.
10. Extend the storefront verifier with structural checks that do not overfit to styling implementation details.

## Files expected to change

- `public/storefront.html` — primary public visual implementation.
- `src/components/StorefrontFrame.jsx` — cache-busting version only, if required.
- `scripts/verify-storefront.mjs` — regression assertions for catalogue structure and retained required controls.
- `specs/005-premium-sneaker-storefront/**` — specification, plan, tasks and implementation findings.

No database migration or Edge Function change is expected.

## UX and accessibility requirements

- Mobile-first breakpoints; no page-level horizontal scrolling.
- Buttons and interactive targets at least 44×44px where practical.
- Visible focus states, semantic buttons/links, accessible labels and status announcements.
- Maintain readable text contrast, particularly muted metadata on dark backgrounds.
- Reserve image dimensions/aspect ratios and lazy-load below-the-fold media.
- Respect `prefers-reduced-motion`.
- Avoid hover-only affordances; touch interactions must be discoverable.
- Keep catalogue controls usable with keyboard and screen readers.

## Verification

Automated:
- `npm test`
- `npm run verify`
- `npm run build`
- Verify one valid inline module, public-only Supabase configuration and no secret exposure.
- Verify dynamic homepage sections, media metadata and real product catalogue wiring remain present.
- Verify the public storefront wrapper cache version is updated.

Manual:
- Mobile viewport (narrow phone), tablet and desktop.
- Empty catalogue / failed Supabase load.
- Products with and without images; sneaker and accessory/non-sneaker product.
- Multiple images, colors, sizes and unavailable variants.
- Search, category filters, favourites and cart.
- Existing guest checkout, delivery and pickup journeys.
- Admin-configured banners and dynamic sections.
- Keyboard-only navigation and reduced-motion setting.

A passing build is not proof of live Supabase, payment or checkout success; record those checks separately.

## Risks and mitigations

- **Risk:** CSS changes inadvertently hide existing controls. **Mitigation:** retain IDs/data-action hooks and verify interactions after restyling.
- **Risk:** dynamic sections duplicate or suppress catalogue content. **Mitigation:** test each supported section type and static fallback.
- **Risk:** large product photography slows mobile. **Mitigation:** lazy loading, aspect-ratio reservation and existing media URLs.
- **Risk:** cache returns old iframe HTML. **Mitigation:** update the wrapper's version token.
- **Risk:** visual redesign drifts into checkout/business logic. **Mitigation:** explicit non-goal; compare checkout handlers/payload before and after.

## Rollback

Revert the storefront HTML, wrapper cache token and verifier changes on this feature branch. No database or production data changes are included. Do not merge or deploy until the owner reviews the preview and explicitly approves.
