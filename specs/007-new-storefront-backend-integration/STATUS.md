# État du raccordement du ZIP Sweety

La branche contient la spécification Spec Kit 007, l'adaptateur Supabase public et le nouveau frontend fourni en ZIP. L'archive est versionnée dans `assets/sweety-frontend-connected.zip`; le workflow GitHub Pages l'extrait dans `public/sweety-new/` avant le build. `StorefrontFrame` sert désormais cette nouvelle interface.

## Vérifié dans le backend
- Tables et colonnes nécessaires confirmées par le schéma réel.
- Catalogue : produits, catégories, images, options, disponibilités par combinaison taille/couleur et suppléments.
- Zones actives conservées : Cotonou (1 000 FCFA) et retrait sur place (0 FCFA). Aucune zone ni aucun tarif n'a été modifié.
- Les promotions free_shipping actives sont lues pour l'estimation côté frontend ; la fonction SQL create_order recalcule toujours la promotion, les frais et le total côté serveur.
- Les promotions actuellement actives sont des remises quantitatives ; aucune promotion de livraison gratuite n'est active à cette date.
- MTN Mobile Money : orders-create retourne le bénéficiaire et un jeton éphémère ; mtn-payment-proof accepte une preuve ou une référence de transaction.
- Les deux fonctions Edge autorisent actuellement uniquement https://sweetybusiness.com, https://www.sweetybusiness.com et https://offstep.github.io.

## Adaptateur livré sur la branche
- Chargement des produits, catégories, images, options, zones, paramètres, suppléments et promotions.
- Mapping des variantes et contrôle des tailles disponibles par couleur.
- getShippingEligibility et getShippingQuote exposent l'éligibilité à la livraison gratuite sans inventer de seuil.
- Création de commande invité et soumission de preuve MTN via les fonctions Edge existantes.

## Audit local du frontend intégré
- Correction locale du choix de paiement : les deux moyens affichés sont MTN Mobile Money et paiement en espèces.
- Correction locale de la navigation produit pour les identifiants UUID Supabase.
- Ajout d'un fallback visuel lorsqu'un produit n'a pas d'image ni de palette de couleurs.
- Tests smoke locaux réussis : rendu initial, navigation UUID, commande espèces, création de commande MTN et soumission de preuve simulée.
- Les fichiers du frontend et ses correctifs sont maintenant intégrés à la branche via l'archive ZIP. Test smoke local réussi sur rendu initial, navigation UUID, ajout au panier et options de paiement. Aucun navigateur réel ni commande sur Supabase de production n'a été exécuté.

## Reste à faire
- Vérifier le build GitHub Actions puis le parcours réel sur le domaine de production après déploiement contrôlé.
- Tester les options des produits ; ceux avec options non prises en charge doivent rester bloqués proprement.
- Tester commande espèces livraison, espèces retrait, MTN retrait/livraison et preuve de paiement.
- Confirmer l'origine réellement utilisée par le frontend avant toute modification CORS. Aucun fournisseur d'hébergement n'est présumé.
- Faire valider visuellement et fonctionnellement par le propriétaire avant fusion/déploiement.

## Garde-fous
Aucune migration, écriture de données, modification des zones, modification CORS, déploiement Supabase, fusion dans main ou mise en production n'a été faite.
