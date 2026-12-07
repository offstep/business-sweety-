# Intégration SebPay — Sweety Store

## Secrets à ajouter dans Supabase

Dans le projet Supabase **Sweety** → Edge Functions → Secrets, ajouter :

- `SEBPAY_PUBLIC_KEY` : clé publique SebPay (`pk_live_...` ou `pk_test_...`)
- `SEBPAY_SECRET_KEY` : clé secrète SebPay (`sk_live_...` ou `sk_test_...`)
- `SEBPAY_WEBHOOK_SECRET` : secret de signature généré dans la page API SebPay (`whsec_...`)

Ne jamais placer ces valeurs dans le code React, dans `VITE_*`, ni dans GitHub.

## Parcours

1. Le navigateur envoie le panier au Edge Function `sebpay-checkout`.
2. Le serveur crée la commande avec la fonction SQL `create_order` : prix, suppléments, promotions et frais de livraison sont recalculés en base.
3. Le serveur ouvre une session de checkout SebPay en XOF et redirige le client.
4. Au retour, le serveur relit la session SebPay. Seul `transaction_status=approved`, avec montant/devise correspondant à la commande, marque la commande `paid`.
5. Le webhook signé `sebpay-webhook` synchronise aussi le statut.

## Test

Commencer avec les clés sandbox `pk_test_...` / `sk_test_...`. Après les tests, remplacer par les clés live du compte marchand et le secret webhook live.
