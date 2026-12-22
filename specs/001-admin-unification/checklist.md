# Checklist de convergence — Administration unifiée

## Médias
- [ ] Ouvrir une image déjà annotée et vérifier le rechargement du titre/description.
- [ ] Modifier, enregistrer, fermer et rouvrir : les métadonnées persistent.
- [ ] Vérifier les gestes gauche/droite sur un téléphone réel et la navigation clavier.
- [ ] Vérifier qu'une image utilisée par un produit, une bannière, une galerie, une campagne ou un popup est protégée.
- [ ] Simuler un refus RLS / réseau coupé : aucune suppression ne doit être annoncée comme réussie.
- [ ] Vérifier les imports multiples avec un fichier qui échoue au milieu et confirmer le nombre de fichiers importés.

## Boutique et commerce
- [ ] Parcourir catalogue, filtres, fiche produit, variantes, panier et favoris.
- [ ] Vérifier la connexion e-mail et Google, la déconnexion et la persistance de session.
- [ ] Effectuer un checkout de test en environnement isolé.
- [ ] Vérifier la création idempotente de commande et la disponibilité du stock.
- [ ] Vérifier les notifications et l'historique des transitions de commande.

## Sécurité et données
- [ ] Exporter et examiner toutes les politiques RLS, grants et fonctions RPC réellement déployés.
- [ ] Vérifier les politiques Storage des buckets utilisés.
- [ ] Vérifier l'autorisation serveur de chaque Edge Function.
- [ ] Confirmer qu'aucune donnée client ou preuve de paiement ne fuit dans les vues analytiques.
- [ ] Vérifier l'absence de secrets dans le bundle public.

## Studio, publicité et finance
- [ ] Définir et tester le modèle draft/published, prévisualisation, publication et rollback.
- [ ] Définir la source de vérité des dépenses, conversions, frais, coûts et remboursements.
- [ ] Vérifier qu'aucun ROI ou bénéfice n'est affiché quand les données sont incomplètes.
- [ ] Tester la programmation et l'expiration des campagnes sans dépense réelle.

## Livraison
- [x] `npm test` exécuté via `npm run build` sur GitHub Actions.
- [x] `npm run verify` exécuté via `npm run build` sur GitHub Actions.
- [x] Compilation Vite réussie sur GitHub Actions.
- [x] Déploiement GitHub Pages confirmé pour le code applicatif `5492b1ad905f3b9657d971f891050ab44877b388`.
- [ ] Smoke test manuel du site publié.
- [ ] Revue finale Spec Kit Analyze / Converge.
