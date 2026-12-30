# Feature: redirection vers l’espace client après connexion

## Problème
Le formulaire d'authentification est rendu dans `public/sweety-new/login.html`, chargé dans un iframe depuis le storefront. Après une connexion réussie, `login.js` met à jour uniquement l'interface de l'iframe. Le storefront parent ne reçoit pas l'état de session et le client reste sur l'écran de connexion au lieu d'accéder à son espace compte.

## User stories
- P1 — En tant que client, après une connexion e-mail/mot de passe réussie, je suis automatiquement redirigé vers mon espace compte dans la boutique principale.
- P1 — En tant que client déjà connecté, si j'ouvre l'icône Mon compte ou recharge la boutique, je retrouve mon espace compte plutôt que le formulaire de connexion.
- P1 — En tant que client, je peux me déconnecter depuis mon espace compte et retrouver la boutique dans un état déconnecté.
- P2 — Après une inscription qui crée immédiatement une session, je rejoins aussi l'espace compte. Si l'e-mail doit être confirmé et qu'aucune session n'existe, le message de confirmation reste visible.

## Critères d'acceptation
1. Une authentification réussie dans l'iframe transmet un signal d'état au document parent; le parent vérifie la session auprès du client Supabase existant avant d'afficher le compte.
2. Le compte est affiché dans le storefront principal, pas dans une simple vue de succès du formulaire de connexion.
3. Une session Supabase existante est reconnue au chargement et l'icône compte ouvre directement l'espace compte.
4. La déconnexion depuis l'espace compte utilise Supabase Auth et ramène à la boutique ou à la connexion déconnectée.
5. Les erreurs de connexion restent visibles et ne déclenchent aucune redirection.
6. Les liens de récupération de mot de passe conservent leur comportement; une session de récupération n'est pas confondue avec une connexion ordinaire.
7. Aucun schéma, RLS, Edge Function, tarif, stock, commande, paiement ou flux de commande invité n'est modifié.
8. Le comportement reste utilisable sur mobile et desktop.

## Hors périmètre
- Ajouter un historique de commandes, des adresses ou des données personnelles supplémentaires au compte.
- Modifier l'authentification Supabase, les fournisseurs OAuth, les rôles ou les politiques RLS.
- Modifier le backend, le checkout invité ou les règles commerciales.

## Diagnostic
Le parent storefront ne possède actuellement aucune vue compte ni écouteur Supabase Auth. Le script d'authentification de l'iframe ne communique pas avec le parent; il affiche seulement un message de connexion réussie dans l'iframe.

## Risques / limites
- Le parcours OAuth et les liens de récupération ont des URL de retour distinctes; leur configuration Supabase n'est pas modifiée dans cette correction.
- Les tests réels d'authentification exigent un compte de test et une configuration Supabase disponible; ils ne sont pas remplacés par un simple build.
