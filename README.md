# Sweety Business : site boutique

Un seul fichier : `index.html`. Ouvrez-le dans un navigateur, ou déposez-le tel quel chez n'importe quel hébergeur statique.

## Où modifier
Tout se règle dans l'objet `CONFIG`, en haut du script :
- `whatsapp` : numéro au format international sans « + » (active le bouton Commander).
- `freeShipping`, `currency`, `sizes`.
- `products` : nom, marque, catégorie (`use`), prix, étiquette, couleurs (`v`).
- `banner` : diapositives de la bannière. `bannerDelay` : durée d'une diapositive (ms).
- `gallery`, `ads`, `perks`.
- `info` : texte de description, livraison et retours (à remplacer par vos vraies conditions).

## Bannière : images et vidéos
- Image : `{ title, sub, src: 'chemin-ou-url.jpg' }`. Elle remplit tout l'écran (recadrage centré), prévoir 1920×1080 ou plus.
- Vidéo : `{ title, sub, video: 'fichier.mp4', poster: 'image.jpg', duration: 8000 }`. Lecture automatique, sans son, en boucle ; `duration` règle le temps avant la diapositive suivante.
- Le défilement est automatique (pause au survol ou au toucher, arrêt si l'onglet est caché ou si le téléphone demande moins d'animations) et se fait aussi à la main.
- Hébergé sur votre propre domaine, `src` et `video` peuvent pointer vers des fichiers. Dans l'aperçu Claude, les fichiers externes sont bloqués : il faut les intégrer dans la page.

## Limites
- Produits, prix et visuels de chaussures : données de démonstration.
- Aucune base de données : le panier et les favoris sont gardés dans le navigateur du visiteur. La commande part par WhatsApp.
- Produits, images et vidéos de la bannière, photos de la galerie : à renseigner dans `CONFIG` (`products`, `banner`, `gallery`).
