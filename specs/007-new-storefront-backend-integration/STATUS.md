# État du raccordement du nouveau storefront Sweety

## État actuel
- Les fichiers uploadés par le propriétaire ont été copiés dans `public/sweety-new/` sur cette branche de staging.
- L'adaptateur Supabase existant est présent dans `public/sweety-backend.js`.
- La configuration publique Supabase existante est conservée dans `public/storefront-config.js`.
- Le point d'entrée racine `index.html` a été restauré en entrée Vite/React (`src/main.jsx`) ; les fichiers statiques importés sont isolés sous `public/sweety-new/`.
- `app.js`, `styles.css` et `LISEZMOI.md` ne sont plus à la racine, ce qui corrige les deux erreurs du vérificateur de structure.
- Le storefront actif `public/storefront.html` et le routage React restent inchangés.
- Aucun déploiement, aucune fusion, aucune migration, aucune écriture métier et aucune modification des zones ou CORS.

## Audit du ZIP importé
- Le ZIP contient un prototype HTML/CSS/JS autonome, non raccordé au backend.
- Catalogue, prix, variantes et produits sont codés en dur dans `app.js`.
- Frais/zones de livraison sont codés en dur et ne reflètent pas le backend.
- Connexion client et accès équipe sont simulés côté navigateur ; ils ne constituent pas une authentification ni une autorisation sécurisée.
- Les commandes sont stockées uniquement dans un tableau en mémoire ; la validation affiche explicitement une commande simulée.
- Le numéro et le titulaire MTN sont des placeholders fictifs.
- Les codes promotionnels, remises et seuils sont définis localement.
- Les suppléments et options ne correspondent pas encore au contrat Supabase.
- Le fichier HTML charge le JS comme script classique, alors que l'adaptateur existant est un module ES : l'initialisation doit être conçue explicitement, sans exposer de fonctions admin côté client.

## Adaptateur Supabase disponible
- Lecture du catalogue, catégories, images, options, zones, paramètres, suppléments et promotions.
- Mapping des variantes et contrôle de disponibilité taille/couleur.
- Estimation de la livraison gratuite à partir des promotions actives.
- Création de commandes invitées via `orders-create`.
- Soumission de preuve MTN via `mtn-payment-proof`.
- La fonction serveur reste l'autorité pour recalculer prix, promotions, frais et total.

## Progression du raccordement
- Le prototype lit maintenant le catalogue, les catégories, les variantes, les images, les options, les promotions et les zones actives depuis Supabase via `public/sweety-backend.js`.
- Les UUID sont conservés dans les handlers du catalogue et du panier ; les pointures affichées proviennent des options disponibles.
- Les frais affichés sont calculés depuis les zones actives ; le serveur reste l'autorité sur le total final et les promotions.
- Le checkout invité crée les commandes via `orders-create` ; le parcours MTN récupère le bénéficiaire serveur puis transmet la preuve via `mtn-payment-proof` avec le jeton de commande.
- Le formulaire ne demande pas d'e-mail. Les erreurs backend ne produisent pas de faux succès.
- L'entrée de l'espace équipe de démonstration et sa route d'affichage ont été retirées du storefront ; le nettoyage du code mort de démonstration reste à faire.

## Restant avant activation
- Nettoyer intégralement les fonctions mortes de compte/équipe/admin et les éléments accessoires du prototype qui ne correspondent pas au modèle de données réel.
- Tester les parcours réels sur l'origine frontend confirmée et autorisée par CORS (catalogue, zone, commande espèces, commande MTN, preuve, erreurs).
- Refaire le build après les derniers commits : le contrôle GitHub Actions a réussi sur le commit `712f109`, mais les retouches UI ultérieures ne disposent pas encore d'un nouveau run.
- Faire valider visuellement et commercialement le storefront par le propriétaire avant toute activation.
- Confirmer l'origine réelle avant toute modification CORS.

## Règles métier préservées
- Zones existantes inchangées : Cotonou et retrait sur place.
- Aucune suppression/réinitialisation des données.
- Pas de champ e-mail au checkout invité.
- Pas de commande WhatsApp.
- Retrait sur place avec paiement MTN possible.
- Livraison gratuite pilotée par les promotions/conditions existantes du backend.
- Backend Supabase uniquement ; aucun rôle Vercel dans l'architecture Sweety Business.
