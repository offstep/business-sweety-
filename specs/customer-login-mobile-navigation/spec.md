# Feature: espace client et navigation mobile

## Objectif
Remplacer l'écran de connexion fictif du storefront par un espace client relié à Supabase Auth et corriger la barre de navigation mobile qui est mal positionnée/partiellement masquée.

## User stories
- P1 — En tant que client, je peux créer un compte avec mon e-mail et un mot de passe, puis recevoir un retour clair sur la confirmation éventuelle de mon adresse.
- P1 — En tant que client, je peux me connecter, me déconnecter et consulter l'état de ma session.
- P2 — En tant que client, je peux demander un lien de réinitialisation du mot de passe.
- P2 — En tant que client, je peux utiliser Google si le fournisseur OAuth est activé dans Supabase.
- P1 — Sur téléphone, je peux voir et utiliser toute la barre de navigation sans qu'elle soit coupée par le bas de l'écran ou la zone système.

## Critères d'acceptation
1. L'icône de compte ouvre un vrai écran connexion/inscription et non « commande sans compte ».
2. Les opérations Auth passent uniquement par le client Supabase public déjà instancié; aucun rôle n'est attribué depuis user_metadata et aucune clé secrète n'est ajoutée au navigateur.
3. Les erreurs Auth sont affichées sans exposer de jetons; les boutons sont désactivés pendant les requêtes.
4. La session existante est reconnue après rechargement; l'utilisateur peut se déconnecter.
5. Le flux de récupération permet de définir un nouveau mot de passe après le lien e-mail.
6. La navigation reste entièrement visible sur les écrans mobiles avec safe-area, cibles tactiles d'au moins 44 px et espace réservé au contenu.
7. Le parcours de commande invité existant reste inchangé.
8. Aucun schéma, zone de livraison, commande, tarif ou logique de paiement n'est modifié.

## Hors périmètre
- Exiger un compte pour commander.
- Modifier les rôles administrateur ou les politiques RLS.
- Changer les zones de livraison, les tarifs, le checkout ou le fournisseur d'hébergement.

## Risques / points à confirmer
- Le fournisseur Google doit être activé et son URL de redirection autorisée dans Supabase pour que le bouton Google fonctionne.
- Les liens de confirmation/récupération doivent autoriser l'URL publique du storefront.
