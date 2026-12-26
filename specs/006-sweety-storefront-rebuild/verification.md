# Verification: Refonte complète du storefront Sweety Business

**Branch**: `design/006-sweety-storefront-rebuild`

## Baseline audit

- Public storefront is a standalone HTML document embedded by the React iframe.
- Existing CSS contained legacy declarations and several theme overrides; the new branch replaces the previous final theme override with a unified 006 visual layer.
- Catalogue and dynamic homepage sections are loaded from Supabase.
- Product detail, variant selection, favorites and cart use existing DOM IDs and delegated `data-a` actions.
- Cart ordering still depends on `CONFIG.whatsapp`; the public config currently has an empty WhatsApp number. This task preserves that behavior and does not claim to implement checkout.

## Open Agent Skill library consulted

From `offstep/open-assistant-skills`:
- `ui-ux-design-engineering`
- `responsive-storefront`
- `product-page-design`
- `cart-logic`

## Implemented

- Replaced the previous final storefront theme layer with a unified espresso / parchment design system.
- Reworked banner, header, intro/search, catalogue hierarchy, product cards, product detail surfaces, cart drawer, account dialog, gallery, dynamic sections, footer and mobile navigation styles.
- Added an explicit catalogue CTA in the intro.
- Kept the existing Supabase client/config, product data, search/filter/favorite/cart logic, account actions, admin-managed sections and checkout configuration untouched.
- Updated iframe cache key to `sweety-006-editorial-20261226`.
- Extended storefront verifier for design tokens, responsive product grid, commerce hooks and reduced-motion support.

## Automated verification

Pending GitHub Actions for the pull request:
- `npm test`
- `npm run verify`
- `npm run build`

## Manual / rendered verification

Pending actual rendered preview. Must check narrow phone, tablet and desktop; catalogue; product detail/gallery/variants; favorites/cart; account dialog; admin-managed content; keyboard focus and reduced motion.

## Known limitations

A successful source/build check is not evidence that live Supabase queries, admin media, account OAuth, order processing or payment workflows have been exercised in a browser. No checkout/payment changes are included.
