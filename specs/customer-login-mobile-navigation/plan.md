# Plan — espace client et navigation mobile

## Architecture conservée
- Storefront statique dans `public/sweety-new/`, chargé dans `StorefrontFrame`.
- Adaptateur existant `public/sweety-backend.js`; réutiliser son instance `sb` et Supabase Auth.
- Pas de modification React admin, de schéma Supabase, de RLS, de checkout invité ni de déploiement.

## Fichiers
1. `public/sweety-new/app.js`: état Auth, rendu login/inscription/session/récupération, actions Supabase Auth, écoute de session.
2. `public/sweety-new/styles.css`: safe-area, positionnement et taille de la navigation mobile; styles du formulaire client.
3. `public/sweety-new/index.html`: inchangé.
4. `src/components/StorefrontFrame.jsx`: changer le paramètre de cache du iframe après mise à jour.

## Contrats
- Auth: `signInWithPassword`, `signUp`, `signOut`, `resetPasswordForEmail`, `updateUser`, `signInWithOAuth`.
- Redirection OAuth/récupération: URL de la page actuelle du storefront.
- Autorisation: l'UI n'accorde aucun rôle; RLS et fonctions serveur restent autorité.
- Aucun changement backend ou migration.

## Vérification
- Tests statiques des vues/actions Auth et absence de secret dans les sources publiques.
- Vérifier les sélecteurs de navigation/safe-area et les tailles tactiles.
- Exécuter `npm test`, `npm run verify`, `npm run build`.
- Les essais réels e-mail/Google nécessitent une configuration et des comptes de test Supabase; ne pas prétendre les avoir effectués sans preuve.

## Risques et retour arrière
- Le bouton Google peut rester indisponible si OAuth n'est pas configuré; afficher une erreur explicite.
- Retour arrière: rétablir les versions précédentes des trois fichiers storefront et le cache-buster précédent.
