# Feature Specification: Politiques publiques de Sweety Business

**Branch**: `feat/store-policies`  
**Date**: 2026-12-28  
**Status**: Approved by owner for public policy copy and storefront integration

## Outcome

Publier dans le pied de page de la vitrine les règles de livraison, préparation, service client, paiement Mobile Money et retours/échanges, en cohérence avec les règles communiquées par le propriétaire.

## Approved decisions

- Si Sweety ne dispose pas de livreur, la livraison peut être confiée à un coursier via Yango ou Gozem, selon disponibilité.
- Chaque paire est emballée dans son carton et un sachet transparent.
- Des chaussettes sont ajoutées lorsqu'elles sont indiquées dans l'offre ou la commande.
- Un petit cadeau peut être ajouté aléatoirement, sans garantie.
- Sweety fait de son mieux pour répondre aux messages et traiter les commandes rapidement.
- Le délai pour signaler une demande de retour/échange passe de 7 à 3 jours après réception.
- Une paire simplement essayée à l'intérieur, propre et intacte, peut être présentée pour échange si elle ne convient pas.
- Une paire sale ou portée à l'extérieur n'est pas reprise/échangée.
- Pour Mobile Money, le client envoie une capture d'écran et si disponible la référence après transfert.
- La capture seule ne confirme pas le paiement : les informations doivent correspondre et la transaction doit être vérifiée.
- En l'absence de preuve, Sweety peut relancer le client.
- Les preuves anciennes, modifiées, réutilisées ou non concordantes sont refusées.
- En cas de tentative de fraude délibérée établie, Sweety peut annuler la commande, refuser de nouvelles commandes ou suspendre le compte, et transmettre les éléments utiles au prestataire de paiement ou aux autorités compétentes lorsque justifié.

## Functional requirements

- **FR-001** Afficher les politiques dans le pied de page de la vitrine.
- **FR-002** Ajouter les rubriques Livraison, Préparation & service, Paiement et Retours.
- **FR-003** Afficher Yango et Gozem uniquement comme possibilités de recours à des coursiers selon disponibilité, sans promettre leur disponibilité.
- **FR-004** Expliquer la vérification du paiement et le statut d'attente tant que la transaction n'est pas vérifiée.
- **FR-005** Expliquer la possibilité de relance en cas de preuve manquante.
- **FR-006** Fixer le délai de retour/échange à 3 jours sans élargir l'éligibilité des articles.
- **FR-007** Ne pas présenter un cadeau ni des chaussettes comme garantis lorsqu'ils ne sont pas indiqués.
- **FR-008** Ne pas déclarer automatiquement frauduleux un paiement simplement retardé ou comportant une erreur ; demander vérification complémentaire en cas de doute.

## Out of scope

- Développer le moteur de relances automatiques (rappels SMS/WhatsApp/email), ses délais et ses canaux.
- Modifier le traitement backend des paiements ou les statuts de commande.
- Ajouter des pénalités financières fixes, des frais de fraude ou des sanctions automatiques.
- Compléter les mentions légales et la politique de confidentialité sans informations vérifiées de l'entreprise.
- Déployer ou fusionner sans validation explicite du propriétaire.

## Success criteria

- Les rubriques publiques sont accessibles depuis le footer.
- Le contenu affiche les règles validées ci-dessus.
- Les 3 jours remplacent l'ancien délai de 7 jours.
- Les vérifications automatisées et le build passent.
