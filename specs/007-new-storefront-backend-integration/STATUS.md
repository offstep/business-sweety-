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

## Tâches restantes avant activation
- Remplacer les données fictives du prototype par les données Supabase.
- Adapter les identifiants numériques du prototype aux UUID Supabase dans toutes les vues et handlers.
- Remplacer le checkout simulé par les appels backend ; gérer la réponse MTN et la preuve de paiement en deux étapes.
- Utiliser les zones actives réelles ; ne jamais réintroduire les tarifs fictifs du ZIP.
- Supprimer l'administration/les rôles simulés du storefront public et conserver l'administration React existante.
- Vérifier les options/suppléments non supportés : bloquer proprement la commande plutôt que perdre des choix.
- Exécuter les tests de build, smoke et parcours de commande avant de changer le routage public.
- Vérifier l'origine finale avant tout ajustement CORS.

## Règles métier préservées
- Zones existantes inchangées : Cotonou et retrait sur place.
- Aucune suppression/réinitialisation des données.
- Pas de champ e-mail au checkout invité.
- Pas de commande WhatsApp.
- Retrait sur place avec paiement MTN possible.
- Livraison gratuite pilotée par les promotions/conditions existantes du backend.
- Backend Supabase uniquement ; aucun rôle Vercel dans l'architecture Sweety Business.
