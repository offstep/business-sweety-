# Release checklist — Content Studio

## Administration
- [ ] Every visible section row opens the matching editor.
- [ ] Editor back link returns to `/admin/contenu`.
- [ ] Existing section values hydrate correctly after reload.
- [ ] Add, duplicate, delete, hide and show actions persist.
- [ ] Duplicated sections start hidden.
- [ ] Up/down reorder persists positions and survives reload.
- [ ] A failed query/save/delete displays an error and does not claim success.

## Public storefront
- [ ] Public query returns only `is_visible = true` sections.
- [ ] Sections render in persisted position order.
- [ ] All 11 currently visible production sections render as expected.
- [ ] Expired countdown is omitted.
- [ ] Hidden blocks remain absent from public output.
- [ ] Dynamic categories do not duplicate static categories.
- [ ] Dynamic product rails do not duplicate static featured products.
- [ ] Dynamic gallery/partner blocks hide only their matching static areas.
- [ ] If `home_sections` query fails, static storefront remains usable.
- [ ] Unknown or incomplete block config does not break storefront boot.
- [ ] Text/URLs are escaped; malicious HTML is rendered as text.

## Responsive and accessibility
- [ ] Desktop width (1280px+) has no horizontal overflow.
- [ ] Mobile width (360px–430px) has no horizontal overflow.
- [ ] Touch targets are usable and section cards remain readable.
- [ ] Reordering works with buttons and keyboard.
- [ ] Images have useful alt text where applicable.
- [ ] Reduced-motion preferences are respected.

## Security and release
- [ ] Only admins can create/update/delete sections.
- [ ] Public RLS returns visible sections only.
- [ ] No secrets or private content are added to `home_sections.config`.
- [x] `npm test` and `npm run verify` passed in GitHub Actions build.
- [x] Vite build and GitHub Pages deployment succeeded for code SHA `5492b1ad905f3b9657d971f891050ab44877b388`.
- [ ] Manual authenticated admin smoke test completed.
- [ ] Manual storefront desktop/mobile smoke test completed.
