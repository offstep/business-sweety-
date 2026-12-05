# Sweety — Boutique actuelle

Ce dossier conserve une copie intégrale du fichier public qui fait fonctionner la boutique au moment de l'export.

- `source/storefront.html` : copie exacte de `public/storefront.html` au commit d'export.
- `theme.json` : thème déclaratif compatible avec le gestionnaire de thèmes Sweety. Il reprend les variables de couleur natives et ne rajoute aucune section, afin de ne pas dupliquer le contenu déjà rendu par la boutique.

## Important

Le moteur de thèmes Sweety accepte des manifests et des ressources statiques validées. Il n'exécute pas le HTML ou le JavaScript d'un thème importé. Le fichier source est donc conservé comme export/backup complet, tandis que l'installation depuis l'administration applique le thème déclaratif natif et laisse intacts les composants, le catalogue, le panier, les comptes et le processus de commande.

Pour actualiser cet export après une modification de la boutique, recopier le fichier `public/storefront.html` dans `source/storefront.html`.
