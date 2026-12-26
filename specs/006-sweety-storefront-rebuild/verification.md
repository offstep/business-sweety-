# Verification: Refonte complète du storefront Sweety Business

**Branch**: `design/006-sweety-storefront-rebuild`

## Baseline audit

- Current storefront is a standalone HTML document embedded by a React iframe.
- Existing visual rules contain legacy light-theme declarations followed by multiple later overrides, creating a difficult-to-maintain cascade.
- The public catalogue is loaded from Supabase and includes dynamic admin-managed content.
- Product detail, variant selection, favorites and cart use existing DOM IDs and `data-a` delegated actions.
- Cart ordering currently depends on `CONFIG.whatsapp`; the public config currently has an empty WhatsApp number. This task will preserve that behavior and will not claim to implement checkout.

## Skills consulted

- Open Agent Skill library: `ui-ux-design-engineering`
- Open Agent Skill library: `responsive-storefront`
- Open Agent Skill library: `product-page-design`
- Open Agent Skill library: `cart-logic`

## Automated verification

Pending implementation.

## Manual verification

Pending rendered preview and interaction QA.

## Known limitations

A passing source/build check is not evidence that live Supabase queries, admin media, account OAuth, order processing or payment workflows have been exercised in a browser.
