# Implementation Plan: Administration unifiée et fiable de Sweety Business

**Branch**: `001-admin-unification`  
**Spec**: [spec.md](./spec.md)  
**Baseline**: `ebc0a56867c218adc82509129523d59d8a0f47d8`

## Summary

Appliquer le Spec Kit dans le dépôt puis livrer par tranches vérifiables. La première tranche corrige la médiathèque et ses risques de données. Les lots studio, commandes/stock, publicité et finance suivent sans remplacer les écrans existants tant que leurs contrats ne sont pas vérifiés.

## Technical context

- Frontend: React 18 + Vite + React Router HashRouter.
- Storefront: `public/storefront.html`, intégré par `src/components/StorefrontFrame.jsx`.
- Backend: Supabase JS, Postgres/RLS, Storage bucket `media`, Edge Function `orders-create`.
- Existing checks: `npm run verify` appelle `scripts/verify.mjs` et `scripts/verify-storefront.mjs`; `npm run build` ajoute le build Vite.
- No dedicated unit/integration test runner is configured yet.
- Deployment: GitHub Actions / GitHub Pages.

## Constitution and governance gate

- [x] Architecture existante préservée.
- [x] Frontend public ne contient que la clé Supabase publishable.
- [ ] RLS/Storage policies de toutes les tables et buckets vérifiées contre l'état live.
- [x] Aucun secret ni changement de permission privilégiée ajouté.
- [x] Aucune mutation financière ou de production réalisée.
- [ ] Smoke tests manuels de connexion, panier, checkout, commandes et admin.

## Research and decisions

| Question | Evidence | Decision | Reason |
|---|---|---|---|
| Pourquoi les métadonnées ne sont-elles pas rechargées ? | `MediaLibrary.jsx` initialise les champs à vide; la lecture ne récupère pas `media_metadata`. | Corriger lecture + hydratation. | Régression directement visible dans le code. |
| Le swipe existe-t-il ? | Navigation actuelle uniquement par boutons. | Ajouter pointer/touch swipe avec seuil et clavier. | Répond au besoin tactile et garde l'accessibilité. |
| Peut-on supprimer sans casser les contenus ? | `deleteMedia` supprime directement Storage sans recherche de références. | Refuser par défaut si référence détectée ou contrôle en erreur. | Préserve les produits et contenus publiés. |
| Le studio est-il un page builder ? | `ContentStudio.jsx` présente des liens vers des modules existants. | Le traiter comme lot ultérieur; ne pas promettre un builder existant. | Besoin de définir modèle de blocs et publication. |
| La doc reflète-t-elle l'app ? | README décrit un HTML autonome sans DB; package révèle React/Vite/Supabase. | Réécrire README factuellement. | Réduit les erreurs d'exploitation. |
| Peut-on modifier les politiques SQL maintenant ? | Les migrations présentes ne couvrent pas toutes les tables et politiques; schéma live incomplet dans le dépôt. | Ne pas inventer de migration RLS. Faire un inventaire ciblé avant toute migration. | Sécurité sans faux sentiment de couverture. |

## Architecture and data model

### Tranche 1 — Media library
- Charger `storefront_visuals.config` une seule fois et dériver les métadonnées par chemin Storage.
- Garder la structure JSON existante `config.media_metadata[path] = { title, description }` afin d'éviter une migration.
- Navigation: index basé sur la liste complète, swipe horizontal, boutons précédent/suivant, touches fléchées; prévenir la perte de saisie non enregistrée.
- Suppression: avant Storage.remove, rechercher les chemins/URLs dans les sources identifiées (products.cover_image_url, product_images.url, storefront_visuals.config); en cas de doute/erreur, bloquer.
- Ne pas supprimer les métadonnées ni médias non référencés automatiquement dans cette tranche.

### Tranche 2 — Content studio
- Définir un registre de blocs versionné et une séparation draft/published.
- Faire l'inventaire des tables existantes (`home_sections`, `storefront_visuals`) et des usages du storefront avant de choisir un schéma.
- Prévoir preview, publish atomique, historique/version et rollback.
- Pas de migration avant validation des données et politiques RLS.

### Tranche 3 — Commerce
- Cartographier commandes, items, variantes, stock, paiements, livraison, clients et transitions.
- Vérifier les Edge Functions et RLS; chaque transition sensible doit être serveur-side, idempotente et auditée.
- Pas de changement aux règles de paiement/remboursement sans clarification.

### Tranche 4 — Marketing / finance
- Définir les événements, conversions et dépenses; ne pas calculer ROI/bénéfice à partir de données incomplètes.
- Séparer annonces partenaires et campagnes internes.
- Exiger une source fiable pour dépenses, frais, coûts d'achat et remboursements.

## API / contracts

- Pas de nouveau endpoint dans la tranche 1.
- Metadata shape reste `{ title: string, description: string }` sous `storefront_visuals.config.media_metadata[path]`.
- Le client ne doit pas faire de mutation si la lecture de configuration échoue.
- Références médias: contrôler les colonnes URL connues et le JSON de contenu; si la couverture n'est pas démontrable, désactiver la suppression.

## Files affected

- `.agents/skills/speckit-*/SKILL.md` — workflow Spec Kit réutilisable.
- `.specify/memory/constitution.md`, `.specify/templates/*` — gouvernance et templates.
- `specs/001-admin-unification/*` — specification, plan, tâches et analyse.
- `README.md` — documentation réelle.
- `src/pages/admin/MediaLibrary.jsx` — métadonnées, navigation tactile, suppression sûre.
- `src/lib/media-metadata.js` — helpers testables de validation/normalisation.
- `scripts/verify.mjs` et tests dédiés — couverture des contrats.
- `src/components/StorefrontFrame.jsx` / `public/storefront.html` — uniquement si le rendu public doit consommer les métadonnées; cache-bust obligatoire si storefront modifié.

## Testing and verification

- Add Node built-in tests for metadata normalization and reference matching.
- `npm run verify`
- `npm run build`
- Inspect the generated bundle for accidental secret keys.
- Manual checks still required for Supabase RLS/Storage, touch swipe, auth, checkout and public storefront.
- A green build is not proof of production RLS or payment behavior.

## Live Supabase audit findings\n- 30/30 public tables have RLS enabled.\n- Excess `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN` grants were removed from existing public tables for anon/authenticated and postgres-owned defaults. Supabase-admin-owned defaults remain unresolved.\n- Security Advisor: 2 anon-executable and 3 authenticated-executable SECURITY DEFINER warnings, leaked-password protection disabled, 83 multiple-permissive-policy findings, 18 unindexed foreign keys, 2 RLS init-plan warnings, 1 unused index.\n- Live migration history contains 27 entries; only 11 migration SQL files are currently present in the repo. Recover 16 missing files before any reset/baseline operation.\n- Live Edge Functions: `orders-create`, `mtn-payment-proof`, `sebpay-checkout`, `sebpay-webhook`. Missing deployed source was synced to GitHub.\n\n## Rollout, migration and rollback

- Tranche 1 avoids database schema changes; it uses existing JSON configuration.
- Roll back the source commit if media editor regression appears; uploaded files are not altered by code rollback.
- Do not deploy SQL migrations or modify production data in this phase.
- Storefront cache-bust query must change if `public/storefront.html` changes.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Incomplete media reference scan | Broken images in live store | Fail closed; block delete if coverage uncertain |
| Concurrent JSON config writes | Lost metadata updates | Re-read before write; document race; later move to dedicated table/RPC if needed |
| Swipe conflicts with page scroll | Poor mobile UX | Horizontal threshold, preventDefault only after gesture direction established |
| Unverified RLS | Data exposure or blocked admin | No speculative SQL; perform live policy inventory before changes |
| README drift | Operational confusion | Document actual architecture and current routes |
