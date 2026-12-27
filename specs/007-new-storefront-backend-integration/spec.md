# Spec 007 — Raccordement du nouveau storefront au backend Sweety

**Statut :** en cours — branche d'intégration isolée  
**Date :** 2026-12-27

## Objectif
Connecter le nouveau frontend fourni dans `sweety.zip` aux données et opérations existantes de Supabase sans remplacer ni migrer le backend, ni modifier l'administration React existante.

## Constat sur l'archive
Le ZIP est un prototype statique : catalogue, prix, promotions, frais de livraison, commandes, comptes, équipe et administration sont simulés ou codés en dur. Il n'exécute aucun appel Supabase. Les données de démonstration ne doivent jamais être publiées comme données commerciales.

## Portée
- Lire le catalogue, catégories, images et options depuis Supabase.
- Charger les zones et frais depuis `delivery_zones`; ne jamais utiliser les montants fictifs du prototype.
- Créer les commandes invitées via Edge Function `orders-create` et RPC `create_order`.
- Envoyer les preuves MTN via `mtn-payment-proof` avec le jeton de commande.
- Conserver l'administration React existante comme seule administration réelle.
- Préserver le design, les composants et le parcours du ZIP autant que possible.
- Aucune migration, suppression, modification de données ou déploiement de fonction dans cette tranche.

## Contrats confirmés
- `products`: identifiants UUID, prix et stock pilotés par la base.
- `option_types` / `option_values`: chaque option configurée pour un produit est obligatoire lors de la création de commande.
- `delivery_zones`: zones actives incluant une zone de retrait (`is_pickup`).
- RPC `create_order(p jsonb)`: attend `customer.name`, `customer.phone`, `customer.city`, `customer.district`, `customer.address`, `zone_id` et des lignes `items`; les prix et totaux sont recalculés côté serveur.
- `orders-create`: actions `create_cod`, `create_cash_pickup`, `create_mtn_manual`.
- `mtn-payment-proof`: reçoit un multipart avec `order_number`, `payment_token`, `transaction_ref` et/ou `proof`.

## Décisions de sécurité
- Aucune clé service_role dans le navigateur.
- Les montants et frais du client ne font pas autorité.
- Un paiement MTN n'est jamais déclaré payé avant validation administrative.
- Les rôles de l'administration ne sont jamais simulés côté client.
- Les options produit non représentées dans l'interface doivent bloquer la commande plutôt que choisir une valeur arbitraire.

## Critères d'acceptation
1. Le catalogue affiché provient des lignes actives de Supabase.
2. Les options sélectionnées correspondent à des valeurs réellement disponibles.
3. Une zone et ses frais sont chargés depuis la base.
4. Une commande invité utilise les fonctions existantes et retourne un numéro réel.
5. Une preuve MTN est associée à la commande avec son jeton éphémère.
6. Une erreur de réseau/API n'affiche jamais un succès.
7. Le panneau d'administration simulé du ZIP ne donne aucun accès privilégié; l'administration actuelle reste séparée.
8. Build/tests passent et aucun changement n'est appliqué à la base de production.

## Hors portée / à clarifier
- Réconciliation des promotions du prototype avec les promotions réellement actives en base.
- Paiement MTN : les coordonnées de bénéficiaire doivent être lues depuis une configuration serveur fiable, pas depuis les valeurs fictives du ZIP.
- Authentification Google côté client : à connecter uniquement si le fournisseur Google est correctement configuré dans Supabase Auth.
- Le CORS actuel des Edge Functions est limité aux origines déjà autorisées. L'origine exacte du frontend en production devra être confirmée avant toute modification CORS. Aucun fournisseur d'hébergement n'est présumé.
