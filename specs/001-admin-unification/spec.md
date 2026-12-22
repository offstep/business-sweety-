# Feature Specification: Administration unifiée et fiable de Sweety Business

**Branch**: `001-admin-unification`  
**Date**: 2026-12-22  
**Status**: Approved for incremental implementation by the project owner  
**Owner**: Project owner

## Problem and desired outcome

L'administration dispose déjà d'écrans distincts pour le catalogue, la vitrine, la médiathèque, les publicités, les commandes et les statistiques. Ces outils ne forment pas encore un système cohérent : les métadonnées médias ne sont pas correctement réutilisées, le studio est un hub de liens plutôt qu'un éditeur, la suppression de médias ne protège pas les références, les parcours commerce ne sont pas suffisamment auditables et la documentation ne décrit plus l'application réelle.

Le résultat attendu est une administration intégrée, sûre et vérifiable, sans casser la boutique existante.

## Scope

### In scope
- Installer dans ce dépôt le workflow Spec Kit réutilisable : skills, constitution et templates.
- Définir une architecture incrémentale et une traçabilité spec → plan → tâches → preuves.
- Corriger les fondations de la médiathèque : métadonnées chargées à la réouverture, navigation tactile au swipe, enregistrement fiable et prévention des suppressions de médias encore référencés.
- Définir une source canonique de métadonnées et son contrat de lecture par les composants d'administration et le storefront.
- Renforcer les contrôles automatisés, les parcours de vérification et la documentation.
- Préparer les lots suivants : studio visuel avec brouillon/publication, gestion commerciale complète, publicités et pilotage financier.

### Out of scope for the first implementation slice
- Réécriture totale du storefront ou migration de framework.
- Déploiement de migrations Supabase en production sans contrôle de l'état réel de la base.
- Activation de prestataires de paiement, campagnes payantes, remboursements ou dépenses réelles.
- Modification des règles métier de stock, prix, livraison ou remboursement sans validation explicite.
- Suppression irréversible de fichiers ou de données client sans preuve de non-référence et approbation.

## User stories and acceptance scenarios

### US1 — Administrer les médias de façon cohérente (Priority: P1)
En tant qu'administrateur, je veux importer plusieurs médias puis éditer chaque média avec ses informations persistantes, afin de réutiliser les visuels sans ressaisie.

**Independent test:** ouvrir un média déjà annoté doit recharger son titre et sa description; enregistrer puis rouvrir conserve les valeurs.
- Given plusieurs médias importés, when j'ouvre un média, then l'éditeur affiche son aperçu et ses métadonnées existantes.
- Given un écran tactile, when je glisse horizontalement sur l'aperçu, then je passe au média précédent/suivant sans perdre les saisies non enregistrées.
- Given un échec de lecture ou d'écriture Supabase, when l'opération échoue, then un message explicite apparaît et aucune réussite n'est annoncée.

### US2 — Protéger les ressources utilisées (Priority: P1)
En tant qu'administrateur, je veux être averti avant une suppression qui casserait une page ou un produit.
**Independent test:** un média référencé dans les contenus actifs ne peut pas être supprimé par l'action standard de la médiathèque.
- Given une référence détectée, when je demande la suppression, then l'opération est bloquée et les références sont expliquées.
- Given l'état des références inconnu, when le contrôle échoue, then la suppression est refusée par défaut.

### US3 — Composer et publier les contenus (Priority: P1)
En tant qu'administrateur, je veux créer et prévisualiser des pages/sections à partir de blocs et de médias réutilisables, puis publier explicitement.
**Independent test:** un brouillon non publié ne change pas la boutique publique; une publication confirmée devient visible.
- Given un brouillon, when je l'enregistre, then il reste non public.
- Given un contenu prêt, when je publie, then le système confirme la persistance et le storefront utilise la version publiée.
- Given un échec de publication, then la version publiée précédente reste intacte.

### US4 — Piloter commandes, stock et clients (Priority: P1)
En tant qu'opérateur, je veux un parcours commande traçable, avec historique des statuts, paiement, livraison et stock cohérents.
**Independent test:** chaque transition est autorisée, persistée et horodatée; les paiements ne deviennent confirmés que sur preuve autoritative.
- Given un utilisateur sans permission, when il tente une transition administrative, then le serveur la refuse.
- Given une requête répétée, then elle ne crée pas de double commande ni de double mouvement de stock.

### US5 — Mesurer les campagnes et la rentabilité (Priority: P2)
En tant que gestionnaire, je veux des rapports distinguant impressions, clics, conversions, dépenses, chiffre d'affaires et marge.
**Independent test:** les métriques ont des définitions documentées et les données financières sont traçables.
- Given une campagne sans données de dépense/conversion, then le tableau de bord ne présente pas un ROI inventé.
- Given des coûts incomplets, then le bénéfice est présenté comme indisponible ou partiel.

## Functional requirements

- **FR-001**: Les médias doivent conserver un titre et une description persistants, rechargés dans l'éditeur.
- **FR-002**: L'éditeur doit permettre une navigation précédente/suivante au clavier, par boutons et par geste tactile.
- **FR-003**: Les erreurs Supabase doivent être visibles; aucune mutation ne doit afficher un succès avant confirmation.
- **FR-004**: Une suppression de média doit être refusée si des références sont détectées ou si le contrôle de référence échoue.
- **FR-005**: Les médias, sections et campagnes doivent partager une référence stable et réutilisable.
- **FR-006**: Les contenus doivent distinguer brouillon et version publiée.
- **FR-007**: Les transitions de commande, stock et paiement doivent être validées côté serveur et auditées.
- **FR-008**: Les rapports doivent distinguer données observées, données calculées et données manquantes.
- **FR-009**: L'administration doit respecter les permissions Supabase RLS et ne jamais dépendre uniquement du masquage UI.
- **FR-010**: Le dépôt doit disposer d'une documentation à jour et de contrôles automatisés reproductibles.

## Security, permissions and governance

- Roles and permissions: seuls les administrateurs authentifiés disposant de droits validés par Supabase peuvent modifier contenus, médias, campagnes, produits et commandes.
- Approval boundary: l'owner approuve les changements métier sensibles, les migrations de production, remboursements, dépenses publicitaires et publication/déploiement quand requis.
- Sensitive data: e-mails, adresses, numéros de téléphone, preuves de paiement, jetons et secrets; ne jamais les exposer aux analyses publiques.
- Audit evidence: historique de commandes/statuts, journaux de mutations, commit SHA, résultats de tests et exécution de workflow.
- Stop / rollback: conserver la version publiée antérieure; migrations versionnées; refuser les opérations dont l'état ou les références ne peuvent être vérifiés.

## Data and integrations

- Frontend existant : React 18, Vite, React Router HashRouter.
- Storefront distinct : `public/storefront.html` intégré via `StorefrontFrame`.
- Backend : Supabase Auth, Postgres/RLS, Storage bucket `media`, Edge Function `orders-create`.
- Config actuelle : `storefront_visuals.config` contient notamment les éléments de vitrine et la tentative `media_metadata`.
- Les changements de schéma doivent utiliser une migration SQL versionnée; aucune migration n'est exécutée en production dans cette phase.

## Edge cases and failure modes

- Plusieurs imports : certains fichiers peuvent réussir avant un échec; afficher le nombre exact et permettre de reprendre sans doublon.
- Métadonnées absentes ou invalides : afficher des champs vides sans écraser les autres clés JSON.
- Navigation pendant une saisie : avertir ou conserver la saisie avant de changer de média.
- Média référencé dans un tableau, un produit, une bannière ou une campagne : empêcher sa suppression.
- RLS refusée, réseau coupé, session expirée : afficher l'erreur et conserver les données locales.
- Version publiée obsolète ou mise à jour concurrente : ne pas écraser silencieusement une version plus récente.

## Success criteria

- **SC-001**: les métadonnées d'un média survivent à une fermeture/réouverture de l'éditeur.
- **SC-002**: le swipe fonctionne sur tactile et la navigation boutons/clavier reste accessible.
- **SC-003**: aucun média référencé n'est supprimable par le flux standard; un échec du contrôle bloque aussi la suppression.
- **SC-004**: `npm run build` réussit et les tests ciblés couvrent les fonctions critiques modifiées.
- **SC-005**: README et documentation décrivent le stack et les flux actuels, sans instructions obsolètes.
- **SC-006**: aucune clé secrète n'est ajoutée au frontend; aucune mutation financière ou production n'est exécutée.

## Assumptions and unresolved questions

- Les rôles métier exacts au-delà du rôle Supabase `admin` ne sont pas définis; aucune nouvelle permission n'est inventée.
- [NEEDS CLARIFICATION: règles précises de remboursement, validation manuelle/automatique des paiements, transporteurs et calcul du bénéfice net.]
- [NEEDS CLARIFICATION: les canaux publicitaires et leur mode de facturation/conversion ne sont pas encore spécifiés.]
