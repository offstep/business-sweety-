# Notifications WhatsApp officielles — Sweety

Les notifications de nouvelles commandes sont envoyées via Meta WhatsApp Business Cloud API depuis la fonction Supabase `orders-create`. L'envoi est déclenché après la création et la mise à jour du statut de paiement. Une erreur WhatsApp est journalisée sans annuler la commande.

## Secrets Supabase requis

Dans Supabase Dashboard → Edge Functions → Secrets, ajouter :

- `WHATSAPP_ACCESS_TOKEN` : jeton d'accès Meta permanent/longue durée, conservé côté serveur.
- `WHATSAPP_PHONE_NUMBER_ID` : identifiant du numéro WhatsApp Business expéditeur.

Variables de configuration non secrètes (facultatives) :

- `WHATSAPP_ADMIN_TO` : destinataire E.164. Valeur par défaut : `+22965532460`.
- `WHATSAPP_ORDER_TEMPLATE` : nom du modèle approuvé. Valeur par défaut : `sweety_new_order`.
- `WHATSAPP_TEMPLATE_LANGUAGE` : langue du modèle. Valeur par défaut : `fr`.
- `WHATSAPP_API_VERSION` : version Graph API. Valeur par défaut : `v27.0`.

Ne jamais placer le jeton Meta dans le code frontend, le dépôt GitHub ou une variable `VITE_*`.

## Modèle Meta à créer

Dans WhatsApp Manager → Message templates, créer puis soumettre un modèle :

- Nom : `sweety_new_order`
- Catégorie : Utility
- Langue : French (`fr`)
- Corps exact :

```text
Nouvelle commande Sweety
Commande : {{1}}
Client : {{2}}
Téléphone : {{3}}
Articles : {{4}}
Total : {{5}}
Paiement : {{6}}
```

Fournir des exemples de valeurs pour chaque variable lors de la soumission. Attendre le statut APPROVED avant le test d'envoi.

Le destinataire doit avoir consenti à recevoir ces notifications. L'envoi proactif hors fenêtre de service WhatsApp utilise le modèle approuvé.

## Mise en service

1. Créer/valider le WhatsApp Business Account et le numéro expéditeur dans Meta for Developers.
2. Récupérer le Phone Number ID et générer un jeton d'accès approprié avec les permissions WhatsApp Business nécessaires.
3. Ajouter les deux secrets dans Supabase Dashboard → Edge Functions → Secrets.
4. Soumettre le modèle ci-dessus et attendre son approbation.
5. Effectuer un test contrôlé avec une nouvelle commande réelle autorisée et vérifier le statut du message dans Meta/les logs Edge Function.

L'intégration n'envoie aucune notification si les deux secrets expéditeur ne sont pas configurés. L'échec de notification ne bloque jamais la création de commande.
