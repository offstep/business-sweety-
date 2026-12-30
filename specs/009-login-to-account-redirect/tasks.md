# Tasks — redirection connexion vers espace compte

- [x] T001 [US1] Ajouter une notification postMessage minimale après session authentifiée dans `public/sweety-new/login.js`; conserver les erreurs et le flux recovery.
- [x] T002 [US1] Ajouter le listener parent strict (origine + source iframe) et vérifier la session avec Supabase dans `public/sweety-new/app.js`.
- [x] T003 [US1] Créer une vue compte principale avec e-mail et action de déconnexion dans `public/sweety-new/app.js`.
- [x] T004 [US2] Reconnaître la session au démarrage et diriger l'icône Mon compte vers le bon écran dans `public/sweety-new/app.js`.
- [x] T005 [US1] Incrémenter le cache-buster du storefront dans `src/components/StorefrontFrame.jsx`.
- [x] T006 [VERIFY] Vérifier les transitions, le filtrage postMessage, les erreurs et lancer `npm run build`.
- [x] T007 [REVIEW] Analyser le diff pour confirmer qu'aucun backend, schéma, checkout, paiement ou stock n'a été modifié.


## Preuve de vérification
- `node scripts/verify-storefront.mjs`: succès (GitHub Actions, commit applicatif `54bd462`).
- `npm run build`: succès (GitHub Actions, commit applicatif `54bd462`).
- Le test réel d'une connexion Supabase avec un compte client reste à effectuer dans l'aperçu; aucune session ni donnée client n'a été simulée.
