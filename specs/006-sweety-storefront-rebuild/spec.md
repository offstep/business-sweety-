# Feature Specification: Refonte complète du storefront Sweety Business

**Branch**: `design/006-sweety-storefront-rebuild`  
**Date**: 2026-12-26  
**Status**: Specify + Clarify complete; implementation in progress  
**Supersedes visually**: `specs/005-premium-sneaker-storefront` (does not erase its work)

## Outcome

Rebuild the public storefront as a coherent, premium, editorial commerce experience. Use the owner's previously approved espresso / near-black / warm-cream direction, but remove the visual inconsistencies and layered legacy styling that remain in the current page. The catalogue is the central purpose of the page and must present sneakers and every other active product category.

The result must feel like a real premium boutique, not a generic template: strong product photography, intentional typography, generous but disciplined spacing, clear shopping actions, and a polished mobile-first layout.

## Users and primary tasks

1. Discover Sweety Business and understand what the boutique sells.
2. Browse sneakers and all other active categories.
3. Search and filter the real catalogue.
4. Open a product, inspect photos, sizes, colors and actual availability.
5. Save favourites and manage the cart.
6. Use the currently configured account and order actions without losing existing behavior.

## Design direction

- Deep espresso / near-black foundation with warm cream and parchment product surfaces.
- Editorial serif display headings paired with a highly legible sans-serif for controls and product metadata.
- Real product photography is the visual focus; no decorative fake product imagery where actual media exists.
- A calm, premium header; an immersive but content-aware hero; catalogue immediately visible and easy to reach.
- Product cards with consistent image ratios, legible name/price, and clear availability/variant cues.
- Product details and cart use polished mobile sheets / desktop dialogs.
- Motion is restrained, functional, and disabled under `prefers-reduced-motion`.

## Functional requirements

- **FR-001** Redesign the complete public storefront visual system: header, hero, catalogue, category filters, cards, dynamic content blocks, gallery, collections, outfit, partner sections, product detail, cart, account dialog, media lightbox, footer and mobile navigation.
- **FR-002** Keep the main product catalogue the primary discovery surface.
- **FR-003** Render only real Supabase catalogue products, prices, images, categories, sizes, colors and availability. No fabricated inventory, prices, ratings, testimonials or products.
- **FR-004** Preserve Supabase loading and the existing public publishable-key-only configuration.
- **FR-005** Preserve search, category filtering, favourites, product gallery, size/color selection, cart quantity controls and existing account actions.
- **FR-006** Preserve admin-managed banners, dynamic homepage sections, gallery, collections, outfit, partner content and media metadata.
- **FR-007** Preserve existing checkout/order/payment semantics and current WhatsApp configuration behavior. Do not invent a checkout or activate an unconfigured order channel in this visual task.
- **FR-008** Keep the current React/Vite + standalone `public/storefront.html` iframe architecture unless a documented technical reason requires otherwise.
- **FR-009** Mobile-first responsive layout: no page-level horizontal overflow; product grid is 2 columns on phones and expands appropriately on wider screens.
- **FR-010** Meet practical WCAG 2.2 AA expectations: semantic controls, keyboard access, visible focus, accessible names, status announcements, contrast, reduced motion, and touch targets around 44px or larger.
- **FR-011** Ensure empty, loading, error, unavailable-variant, empty-cart and populated-cart states are visually coherent.
- **FR-012** Update iframe cache-busting when the storefront asset changes.
- **FR-013** Extend automated checks to protect required hooks, dynamic sections, product data wiring and responsive/accessibility essentials.

## Out of scope

- Supabase schema, RLS, Storage, Edge Functions or production data changes.
- New guest checkout, delivery zones, payment methods or order creation behavior.
- Admin dashboard redesign.
- New customer reviews, fake social proof or hard-coded marketing metrics.
- Hosting provider, DNS, Cloudflare or Vercel configuration changes.

## Acceptance criteria

- The public page has one coherent design system rather than contradictory legacy and override layers.
- Catalogue is prominent, readable and usable on mobile and desktop.
- Every existing dynamic section and commerce control remains connected.
- Product detail, favorites, cart and account interactions continue to work.
- No secret key is introduced into public frontend code.
- `npm test`, `npm run verify` and `npm run build` pass.
- Responsive and interaction QA findings are recorded; no claim of visual QA without an actual rendered preview.
- Changes are proposed through a PR; production is not changed until owner approval.
