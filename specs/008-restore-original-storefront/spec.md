# Spec 008 — Restaurer le frontend original et le raccorder à Supabase

## Décision
Le storefront public doit utiliser le HTML et la feuille de style fournis par le propriétaire dans le ZIP du 27 décembre. Ne pas refaire la page ni substituer un autre design. Le frontend d'origine reste la source du rendu et des interactions ; seules les adaptations nécessaires au backend sont autorisées.

## Historique vérifié
- Commit `38cac0e` : upload du ZIP.
- Commit `3b7d9fe` : fichiers décompressés (`index.html`, `app.js`, `styles.css`, `LISEZMOI.md`).
- PR #31 fusionnée dans `3d60808` : intégration du storefront séparé et de l'adaptateur Supabase.
- PR #32 fusionnée dans `4ca65df` : correctif d'initialisation.
- La première intégration avait conservé un frontend adapté mais pas la feuille de style d'origine, et la validation visuelle n'avait pas été faite correctement.

## Mise en œuvre de cette reprise
- Restaurer le HTML original dans `public/sweety-new/index.html`, en ajoutant uniquement le chargement de la configuration publique Supabase.
- Restaurer à l'identique `styles.css` depuis le commit de décompression du ZIP.
- Conserver l'adaptateur `public/sweety-backend.js` pour lire le catalogue réel, les variantes, la disponibilité, les zones et les commandes.
- Garder les identifiants UUID du backend dans les handlers.
- Ajouter des garde-fous explicites à la navigation et au rendu des fiches produit pour éviter un écran vide si un identifiant ou une variante manque.
- Conserver l'entrée React racine uniquement pour maintenir les routes d'administration déjà existantes ; la vitrine charge le HTML original du ZIP.

## Contraintes métier et sécurité
- Supabase reste le backend ; pas de Vercel.
- Ne pas supprimer ni modifier les zones existantes.
- Pas de champ e-mail, pas de commande WhatsApp.
- Pas de commande de test ni de paiement réel en production.
- Aucun secret service_role côté navigateur.
- Les montants finaux et l'éligibilité aux promotions restent recalculés par le serveur.

## Validation
- Vérification syntaxique des scripts.
- Build Vite et tests CI.
- Contrôle du HTML/CSS originaux dans le chemin réellement servi.
- Test navigateur mobile des cartes vers fiches produit, variantes et panier avant toute nouvelle mise en production.
