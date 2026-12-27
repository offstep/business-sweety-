# Sweety — prototype front

Ouvrir `index.html` dans un navigateur (aucune installation). Décompresser le zip avant.

- `index.html` : page d'entrée
- `styles.css` : design (couleur secondaire : #1f6f54)
- `app.js` : produits, panier, paiement, administration

## À remplacer (dans app.js)
- Produits et prix : `const P`, montres juste après `STRAP`
- Photos : ajouter `img:"url"` à chaque variante (`produit.v[i].img`)
- Mobile Money : `MOMO` et `LOGO_MTN`
- Icône Google : `GOOGLE_ICON`
- Codes promo : `CODES` ; livraison : `SHIP`
- Textes entre crochets, politiques (`POL`), pied de page (`foot`)

## Limites (démonstration)
Aucune donnée n'est enregistrée ni envoyée : tout s'efface au rechargement.
La connexion et les rôles sont simulés ; l'administration doit être protégée côté serveur.
Les totaux et les preuves de paiement doivent aussi être vérifiés par le serveur.
