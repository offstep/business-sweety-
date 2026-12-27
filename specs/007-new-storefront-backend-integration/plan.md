# Plan — Spec 007

## Architecture retenue
- Le ZIP est un storefront statique autonome.
- Le backend reste Supabase existant (PostgREST, Auth, Storage, Edge Functions).
- L'administration React/Vite demeure séparée et inchangée.
- Un adaptateur frontend dédié centralise les appels Supabase et les conversions de données.

## Fichiers ciblés
- `public/sweety-backend.js` : client Supabase public, lecture catalogue/zones, création de commande et envoi de preuve.
- `public/storefront-config.js` : configuration publique URL + publishable key, sans secret.
- ZIP d'origine : intégrer l'adaptateur au démarrage, remplacer les constantes de démo et neutraliser l'administration fictive.
- `specs/007-new-storefront-backend-integration/*` : contrats, tests et avancement.

## Séquence
1. Établir le contrat de données depuis les tables et fonctions réelles (fait, lecture seule).
2. Ajouter l'adaptateur sans toucher à la base.
3. Brancher le catalogue et les options en empêchant toute valeur par défaut arbitraire.
4. Brancher les zones réelles et les parcours de commande.
5. Brancher la soumission des preuves MTN.
6. Désactiver les faux comptes et l'administration de démonstration.
7. Exécuter les tests de contrat, vérifier les erreurs et ouvrir une PR de revue.

## Risques
- Certains produits ont des types d'options obligatoires non représentés par le prototype.
- Les tarifs du ZIP ne correspondent pas aux zones de production.
- Le ZIP propose des fonctions accessoires (montres, gravure, suppléments) qui ne sont pas nécessairement modélisées dans le catalogue actuel.
- Toute origine frontend qui n'est pas déjà autorisée peut être rejetée par les règles CORS actuelles. Le fournisseur d'hébergement n'est pas défini par ce plan.

## Rollback
Les modifications sont confinées à une branche dédiée. Aucun schéma ni enregistrement de production n'est modifié. Le retour arrière consiste à fermer la PR et conserver le frontend courant.
