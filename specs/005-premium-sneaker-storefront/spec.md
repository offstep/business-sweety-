# Feature Specification: Refonte premium du storefront Sweety Business

**Branch**: `design/005-premium-sneaker-storefront`  
**Date**: 2026-12-26  
**Status**: Specification ready; implementation not started  
**Reference**: Image supplied by the project owner in this conversation

## Outcome

Transform the entire public Sweety Business storefront into a premium, editorial, mobile-first commerce experience inspired by the supplied reference: dark espresso and near-black surfaces, warm beige/cream contrast, rounded panels, rich product photography and restrained motion.

Sweety Business is a multi-product shop. Sneakers are a primary category, but the storefront must support other existing product categories and accessories. The reference's "Add inspo" photo grid is reinterpreted as the **product catalogue**. It is not a beauty moodboard, stylist directory, appointment system or user-generated inspiration feature.

## User stories

### US1 — Discover the shop (P1)
As a visitor, I land on a distinctive premium storefront that immediately communicates Sweety Business and makes it easy to discover products.
- The hero presents the shop identity and a clear path to browse the catalogue.
- Navigation provides direct access to catalogue, categories, search, favourites and cart.
- The design adapts to small phones, tablets and desktop without horizontal page overflow.

### US2 — Browse the catalogue (P1)
As a visitor, I can browse sneakers and all other active product categories in a visual catalogue.
- The catalogue is a photographic grid inspired by the reference's "Add inspo" area.
- Category chips, search and existing filters remain usable.
- Product cards preserve real product names, prices, images, variants and availability from Supabase.
- No mock products or invented prices are introduced.

### US3 — Inspect a product (P1)
As a visitor, I can open a product and understand its images, price, sizes, colors and stock availability.
- Product detail retains the existing product data and variant availability behavior.
- Images remain properly cropped/contained and usable on mobile.
- The add-to-cart interaction remains clear and accessible.

### US4 — Complete existing shopping actions (P1)
As a visitor, I can use favourites, cart and the approved checkout flow without losing existing behavior.
- Existing cart, guest checkout, delivery/pickup, payment and confirmation logic are preserved.
- This visual redesign does not change checkout business rules or payment semantics.
- A visual change must not make any existing order action inaccessible.

### US5 — Maintain the storefront (P2)
As the shop administrator, existing content management remains compatible.
- Existing dynamic homepage sections, banners, gallery, products, categories, partner placements and media metadata continue to render.
- The public catalogue remains driven by the current Supabase data and admin content configuration.

## Design direction

### Visual language
- Palette: espresso/chocolate, near-black, warm beige, cream and restrained muted taupe.
- Typography: editorial display treatment for major headings; highly legible sans-serif for product information and controls.
- Surfaces: generous rounded corners, subtle borders, soft depth and controlled translucent overlays.
- Photography: product-first, high quality, large images; avoid decorative imagery that competes with product photos.
- Motion: restrained transitions; respect `prefers-reduced-motion`.

### Reference translation
- Reference's dark right-hand phone / photo grid → primary product catalogue.
- Reference's filter pills → product category and catalogue filter chips.
- Reference's image tiles → product cards with image, name, price and availability.
- Reference's cream booking card → product detail / cart summary visual language, not an appointment card.
- Reference's beauty brand imagery and copy → Sweety Business branding and actual shop products.

### Page structure
1. Premium header with brand, search, favourites and cart.
2. Immersive hero / editorial banner with a clear "Explorer le catalogue" action.
3. Category/filter chips.
4. Main product catalogue grid (the visual centerpiece).
5. Optional existing editorial sections (featured products, collections, gallery, outfit, partners) where enabled by current admin content; no duplicate sections.
6. Product detail dialog/sheet, cart and checkout using the existing behavior.
7. Compact footer and mobile navigation.

## Functional requirements

- **FR-001** Apply the visual identity consistently across the entire public storefront, not only one component.
- **FR-002** Reinterpret the reference's "Add inspo" panel as the product catalogue.
- **FR-003** Support sneakers and all active product categories already represented by the data model.
- **FR-004** Preserve existing Supabase catalogue loading, product images, product variants, sizes, colors, availability and prices.
- **FR-005** Preserve search, category filtering, favourites, cart and product detail interactions.
- **FR-006** Preserve all existing checkout and payment behavior; this feature must not silently alter checkout contracts.
- **FR-007** Preserve dynamic homepage sections and admin-managed content.
- **FR-008** Ensure mobile-first responsive behavior, no page-level horizontal overflow, keyboard access, visible focus, accessible labels and practical touch targets of at least 44px.
- **FR-009** Maintain readable text contrast and legible product metadata across dark and light surfaces.
- **FR-010** Respect reduced-motion preferences and reserve image space to avoid layout shift.
- **FR-011** Do not add mock products, hard-coded inventory, fabricated testimonials or fake review counts.
- **FR-012** Keep the existing standalone `public/storefront.html` and iframe architecture unless the implementation plan proves a compelling reason to change it.
- **FR-013** Update the iframe cache-busting version when the storefront asset changes.
- **FR-014** Add/adjust automated checks for the new catalogue structure and retain all existing storefront verification checks.

## Out of scope

- Replacing the Supabase schema or rebuilding the admin dashboard.
- Creating a beauty inspiration/moodboard feature, stylist profiles, appointment booking or deposits.
- Changing checkout fields, delivery zone data, payment providers, payment status semantics or order creation.
- Adding a new customer account requirement.
- Replacing the React/Vite stack or migrating the public storefront to a new framework.
- Deploying to production or merging to `main` without owner approval.

## Constraints and existing architecture

- React + Vite admin application with HashRouter.
- Public storefront is `public/storefront.html`, embedded through `src/components/StorefrontFrame.jsx`.
- Storefront reads the public Supabase configuration from `public/storefront-config.js`.
- Existing data loading and dynamic sections are implemented in the storefront module.
- Current checkout requirements are documented in `specs/003-guest-checkout-delivery-zones/` and remain authoritative.

## Success criteria

- **SC-001** A visitor can identify the shop, reach the catalogue and browse on mobile and desktop.
- **SC-002** The product catalogue is the visual equivalent of the reference photo grid, but displays real Sweety products.
- **SC-003** Sneakers and non-sneaker categories both appear when active products exist.
- **SC-004** Search, filters, product detail, variants, favourites and cart continue to work.
- **SC-005** Existing checkout flow and order payloads are unchanged by the visual redesign.
- **SC-006** Admin-managed sections and media continue to render.
- **SC-007** `npm test`, `npm run verify` and `npm run build` pass.
- **SC-008** Manual mobile and desktop QA records no blocking visual, navigation or commerce regressions.

## Open implementation notes

- Exact product photography and brand assets must come from existing catalogue/media data; do not fabricate assets.
- The supplied reference is a visual direction, not a pixel-perfect desktop layout specification. Responsive composition may be adapted while preserving its palette, depth, typography hierarchy and rounded-card language.
