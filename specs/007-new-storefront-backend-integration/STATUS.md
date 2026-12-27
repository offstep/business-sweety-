# État du raccordement du ZIP Sweety

La branche contient le premier adaptateur Supabase et la spécification Spec Kit 007.

## Vérifié
- URL et publishable key Supabase déjà présentes dans la configuration publique du projet.
- Lecture des tables catalogue : produits, catégories, images, types/valeurs d'options, zones, paramètres et suppléments.
- Contrat réel de création de commande : le serveur recalcule prix, remises et frais; chaque option déclarée sur le produit est obligatoire.
- Actions Edge Function existantes : `create_cod`, `create_cash_pickup`, `create_mtn_manual`.
- Soumission des preuves via `mtn-payment-proof`, avec jeton éphémère.
- Zone de livraison actuellement active et zone de retrait actives identifiées par lecture seule. Les frais proviennent de la base, pas du prototype.

## Pas encore terminé
- Le ZIP n'est pas encore devenu le storefront servi par le dépôt.
- Les composants du prototype utilisent encore des données locales et son administration est fictive.
- Les produits avec des types d'options non gérés par le prototype sont volontairement bloqués par l'adaptateur, au lieu de choisir une option arbitraire.
- L'origine CORS d'une preview n'est pas connue et n'est pas autorisée par les Edge Functions actuelles.
- Les coordonnées MTN retournées par la fonction doivent être présentées à l'utilisateur dans le parcours de paiement; elles ne doivent pas être remplacées par le faux numéro du ZIP.

## Garde-fous
Aucune migration, écriture de données, déploiement Supabase, modification du frontend courant ou fusion dans `main` n'a été faite.
