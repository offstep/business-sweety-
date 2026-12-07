# Audit des fonctionnalités de `index.html` – Sweety

Source examinée : le fichier `index.html` fourni dans la conversation (maquette « Sweety – Runner R4 »). Cette liste distingue les fonctionnalités réellement présentes dans la maquette de celles qui sont déjà intégrées à la boutique et de celles qui nécessitent une vraie configuration métier.

## Déjà reprises ou disponibles dans la boutique

- Galerie produit, choix de couleur et de pointure.
- Indication de disponibilité et alerte de retour en stock.
- Achat immédiat, ajout au panier et quantité.
- Panier latéral, modification des quantités et parcours de commande.
- Étapes de commande et choix des zones de livraison réelles.
- Barre de progression vers la livraison gratuite lorsqu'un seuil est configuré (`API.freeFrom`).
- Accordéons d'informations produit.
- Produits similaires, favoris, comparaison et partage.
- Barre d'achat fixe sur mobile.
- Confirmation d'ajout au panier : présente avant cet audit, enrichie avec le récapitulatif de l'article et de ses suppléments.

## À intégrer ensuite avec des données réelles

- Suggestions d'accessoires complémentaires dans le panier et dans la confirmation d'ajout : utiliser les suppléments actifs du produit, pas les articles codés en dur de la maquette.
- Offres groupées (ex. lot de deux paires) : à piloter par une promotion réellement enregistrée et calculée côté serveur.
- Paliers cadeaux et progression visuelle : à relier aux promotions et seuils effectivement configurés dans l'administration.
- Animation de célébration lors du déblocage d'un avantage : possible après branchement aux vrais paliers.
- Fenêtre de bienvenue / code de première commande : à relier à une campagne et à une collecte d'e-mail consentie.
- Offre de sortie : à relier à une vraie règle promotionnelle et à ne pas afficher à répétition.

## Éléments de la maquette non repris volontairement

- Avis clients et notes chiffrées codés en dur : ils ne doivent pas être affichés sans avis authentiques.
- Notifications de ventes récentes avec noms et villes inventés : elles donnent une fausse preuve sociale.
- Compte à rebours d'expédition et mention « plus que 7 en stock » : aucune donnée réelle ne les justifie dans la maquette.
- Paiement par carte / Mobile Money simulé et confirmation de commande fictive : la maquette ne réalise pas de transaction réelle. Le parcours réel Sweety doit rester connecté au RPC sécurisé `create_order` et aux moyens de paiement réellement activés.
- Réductions, seuils cadeaux, livraison offerte et cadeaux codés en dur dans la maquette : ils ne doivent pas remplacer les promotions et frais définis dans la base.

## Modifications engagées dans cette livraison

- Lecture des suppléments actifs associés à chaque produit depuis Supabase.
- Sélection des suppléments et de leurs options directement sur la fiche produit.
- Transmission des identifiants et options choisis au RPC `create_order`, qui recalcule les prix côté base.
- Affichage des suppléments dans le panier et dans la confirmation d'ajout.
- Illustration SVG 3D transparente d'un livreur au volant, en remplacement de la flèche du bloc Livraison.
