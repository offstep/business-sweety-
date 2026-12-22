# Sweety Business

Boutique e-commerce React + Vite, avec storefront public, administration et backend Supabase.

## Architecture

- **Application admin** : React 18, Vite et React Router en `HashRouter`.
- **Boutique publique** : `public/storefront.html`, application autonome intégrée dans React via `src/components/StorefrontFrame.jsx`.
- **Backend** : Supabase Auth, PostgreSQL avec RLS, Storage et Edge Functions.
- **Médias** : bucket Supabase Storage `media`; les outils admin utilisent la médiathèque centrale.
- **Déploiement** : GitHub Actions vers GitHub Pages, domaine personnalisé `sweetybusiness.com`.
- **PWA** : manifestes, icônes, service worker et page hors ligne dans `public/`.

> Important : le storefront est un document HTML séparé. Toute modification de `public/storefront.html` doit être accompagnée d'une mise à jour du paramètre de cache dans `StorefrontFrame.jsx`.

## Administration

Après connexion avec un compte autorisé par les politiques Supabase :

| Espace | Route |
|---|---|
| Tableau de bord | `/#/admin/dashboard` |
| Catalogue | `/#/admin` |
| Commandes | `/#/admin/ventes` |
| Contenu | `/#/admin/contenu` |
| Médiathèque | `/#/admin/medias` |
| Vitrine et bannières | `/#/admin/vitrine` |
| Studio de création | `/#/admin/studio` |
| Publicités | `/#/admin/publicites` |
| Popups | `/#/admin/popups` |
| Notifications | `/#/admin/notifications` |
| Catégories | `/#/admin/categories` |
| Réglages | `/#/admin/reglages` |
| Administrateurs | `/#/admin/administrateurs` |

## Développement local

Prérequis : Node.js 20 ou plus récent et npm.

```bash
npm install
npm run dev
```

La configuration Supabase du storefront public est dans `public/storefront-config.js` et utilise uniquement une clé publishable. L'administration utilise les variables Vite `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Pour un environnement local, configure-les dans un fichier `.env.local` non versionné.

Ne place jamais de clé `service_role`, de clé secrète Supabase ou de secret de paiement dans le frontend ou dans Git.

## Vérifications

```bash
npm test
npm run verify
npm run build
```

- `npm test` : tests Node.js intégrés.
- `npm run verify` : cohérence des imports/exports, sécurité frontend, structure et syntaxe du storefront.
- `npm run build` : exécute les tests, les vérifications puis compile Vite.

Le succès du build ne remplace pas les tests manuels des flux Supabase, RLS, Storage, authentification, paiement et commande.

## Supabase

Les migrations versionnées sont dans `supabase/migrations/`. Les Edge Functions sont dans `supabase/functions/` et leur configuration de déploiement est dans `supabase/config.toml`. Le rapport de sécurité Supabase et l'état de convergence sont dans `specs/001-admin-unification/security-audit.md`.

Le dépôt contient encore un écart de 16 migrations historiques par rapport à la base en production. Ne réinitialise pas une base à partir de ce dépôt tant que cet historique n'est pas réconcilié.\n\nAvant toute modification de schéma ou de politiques en production :
1. vérifier le schéma et les politiques RLS réellement déployés ;
2. documenter les droits nécessaires par rôle ;
3. préparer une migration idempotente et un plan de retour arrière ;
4. tester dans un environnement isolé ;
5. obtenir l'autorisation avant l'application en production.

## Spec Kit

Le workflow Spec Kit est versionné dans `.agents/skills/speckit-*/SKILL.md`. Les règles d'ingénierie sont dans `.specify/memory/constitution.md`; les modèles sont dans `.specify/templates/`.

Chaque chantier doit suivre :
1. `spec.md` — problème, portée et critères d'acceptation ;
2. clarification des points métier ou sécurité non définis ;
3. `plan.md` — architecture, fichiers, données, risques et vérification ;
4. `tasks.md` — tâches ordonnées et vérifiables ;
5. implémentation et tests ;
6. analyse/convergence avec preuves et risques résiduels.

Le chantier initial est documenté dans `specs/001-admin-unification/`.

## Sécurité et données

- Les autorisations doivent être appliquées par RLS ou fonctions serveur de confiance, pas uniquement par l'interface.
- Les informations client, adresses et preuves de paiement ne doivent pas être exposées aux statistiques publiques.
- Une suppression de média doit être précédée d'une vérification de ses références.
- Les paiements, remboursements, dépenses publicitaires et mutations de stock doivent être traçables et idempotents.
