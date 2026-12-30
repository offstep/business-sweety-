# Plan — redirection connexion vers espace compte

## Architecture conservée
- Storefront statique `public/sweety-new/` dans l'iframe `StorefrontFrame`.
- Supabase Auth déjà initialisé par `createSweetyBackend()`; réutiliser `BACKEND.sb`.
- Le document de connexion reste isolé dans `login.html`; aucune migration ni modification serveur.
- React/Vite, HashRouter et déploiement existant inchangés.

## Diagnostic technique
`public/sweety-new/login.js` initialise un client Supabase dans l'iframe et appelle `signInWithPassword`, mais ne notifie pas la fenêtre parente. Le storefront `app.js` contient des champs d'état `authUser` inutilisés, aucune vue `account`, et l'icône de compte mène toujours à `login`.

## Modifications prévues
1. `public/sweety-new/login.js`: notifier le parent via `postMessage` après l'obtention d'une session authentifiée (et sur les changements de session pertinents); ne transmettre ni jeton ni données sensibles.
2. `public/sweety-new/app.js`: vérifier le message provenant du bon iframe et de la même origine; relire la session depuis `BACKEND.sb.auth.getSession()`; ajouter une vue compte minimale avec e-mail et déconnexion; reconnaître les sessions au démarrage; adapter l'icône Mon compte.
3. `src/components/StorefrontFrame.jsx`: incrémenter le paramètre de cache de l'iframe.
4. Aucune modification de `public/sweety-backend.js`, schéma Supabase ou Edge Functions.

## Sécurité
- Le message inter-fenêtre ne contient qu'un événement indicatif, jamais un access token, refresh token, rôle ou objet utilisateur.
- Le parent n'affiche le compte qu'après confirmation par `BACKEND.sb.auth.getSession()`.
- Vérifier `event.origin` et `event.source` contre l'iframe login réellement rendu.
- La déconnexion est effectuée par le client Supabase existant; l'UI ne confère aucun rôle.

## Vérification
- Contrôler les chemins d'état login → account, session persistée → account, logout → accueil/login.
- Vérifier qu'une erreur Auth ne déclenche pas de message d'authentification.
- Vérifier que le message est filtré par origine et fenêtre source.
- Exécuter `npm run build` et les vérifications disponibles; aucun test live Supabase ne sera déclaré sans compte de test.

## Retour arrière
Rétablir les versions précédentes de `public/sweety-new/login.js`, `public/sweety-new/app.js` et `src/components/StorefrontFrame.jsx`. Aucun changement de données n'est nécessaire.
