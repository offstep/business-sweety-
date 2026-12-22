# Feature Specification: Studio de contenu connecté au storefront

**Branch**: `002-content-studio`  
**Date**: 2026-12-22  
**Status**: Approved for incremental implementation  
**Owner**: Project owner

## Problem and desired outcome

Le dépôt contient une administration `home_sections` avec 24 types de blocs, 16 sections en production, un éditeur de section et une page Studio. Pourtant, le storefront public ne lit jamais `home_sections`, et le routeur React n'enregistre pas la route `/admin/section/:id`. Les liens « Modifier » mènent donc vers un écran inexistant, et les changements de sections ne peuvent pas être reflétés sur la boutique.

Le but est de relier les outils existants de bout en bout avant d'ajouter un nouveau modèle de contenu.

## Scope

### In scope
- Ajouter la route réelle de modification de section et corriger son lien retour.
- Transformer le Studio d'un simple hub de liens en espace de composition et de gestion des sections.
- Réordonner les sections, ajouter, masquer/afficher, dupliquer et modifier les blocs à partir du modèle existant.
- Charger les sections publiques `home_sections` dans le storefront, dans l'ordre `position`.
- Rendre les types de blocs pris en charge par l'éditeur avec rendu responsive et échappement des textes/attributs.
- Éviter les doublons avec les sections statiques existantes : lorsqu'un bloc dynamique correspondant est actif, masquer la zone statique équivalente.
- Préserver les sections masquées et les configurations existantes.

### Out of scope
- Nouvelle table, migration de contenu ou nouveau système de version dans cette première tranche.
- Brouillon/publication distincts : aujourd'hui `is_visible` est le mécanisme public de visibilité.
- Modifier les prix, produits, promotions, stocks, paiements ou règles métier.
- Réécrire le storefront entier ou migrer vers un autre framework.

## User stories and acceptance scenarios

### US1 — Modifier une section depuis l'administration (Priority: P1)
En tant qu'administrateur, je veux ouvrir une section, modifier ses paramètres et revenir à la liste.
**Independent test:** chaque bouton Modifier ouvre le formulaire de la bonne section et le bouton retour revient au Studio.
- Given une section existante, when je clique Modifier, then le bon éditeur s'ouvre avec sa configuration.
- Given un enregistrement réussi, when je recharge l'éditeur, then les valeurs sont persistées.
- Given une erreur Supabase, then le formulaire affiche l'erreur et ne prétend pas avoir enregistré.

### US2 — Composer la page d'accueil (Priority: P1)
En tant qu'administrateur, je veux ajouter, déplacer, masquer, dupliquer et modifier les blocs de la page.
**Independent test:** l'ordre et la visibilité sauvegardés sont visibles dans le storefront après rechargement.
- Given plusieurs blocs, when je les réordonne, then leurs positions persistées reflètent le nouvel ordre.
- Given un bloc masqué, when la boutique se charge, then ce bloc n'est pas rendu publiquement.
- Given une duplication, then le nouveau bloc reçoit un nouvel ID et une position distincte avec une copie de sa configuration.

### US3 — Voir les blocs sur la boutique (Priority: P1)
En tant que visiteur, je veux voir les sections actives créées dans l'administration.
**Independent test:** le storefront lit `home_sections` et rend les sections visibles dans leur ordre.
- Given une section visible et configurée, when le storefront charge, then le bloc est visible avec son contenu.
- Given une section masquée, when le storefront charge, then le bloc n'apparaît pas.
- Given un type inconnu ou une configuration incomplète, then le storefront ignore proprement le bloc ou affiche un fallback non cassant.
- Given une valeur textuelle avec caractères HTML, then elle est affichée comme texte, pas exécutée comme HTML.

## Functional requirements

- **FR-001**: Le routeur doit enregistrer `/admin/section/:id` et les liens retour doivent pointer vers la liste réelle.
- **FR-002**: Le Studio doit lister les sections, leur type, titre, ordre et visibilité.
- **FR-003**: Le Studio doit ajouter, réordonner, masquer/afficher, dupliquer et modifier les sections.
- **FR-004**: Le storefront doit lire uniquement les sections publiques autorisées par RLS, triées par `position`.
- **FR-005**: Le storefront doit rendre les types pris en charge par les données/configuration existantes, sans inventer de champs.
- **FR-006**: Les zones statiques correspondantes ne doivent pas dupliquer les blocs dynamiques.
- **FR-007**: Le rendu des titres, textes, attributs et URLs doit être sûr.
- **FR-008**: Une erreur de lecture des sections ne doit pas rendre toute la boutique indisponible; la boutique statique existante reste un fallback.
- **FR-009**: Aucun changement de schéma ou de politique RLS n'est requis dans cette tranche.

## Data contract

Live table `public.home_sections`:
- `id uuid`
- `type text` constrained to 24 supported types
- `title text nullable`
- `config jsonb`
- `position integer`
- `is_visible boolean`

RLS currently has an admin-all policy and public SELECT policy constrained by `is_visible`. The storefront must rely on this policy and never request hidden sections.

Config fields used by the existing editor include `title`, `subtitle`, `text`, `button_label`, `link_url`, `style`, `layout`, `image_url`, `images`, `ends_at`, `video_url`, `eyebrow`, `ad_format`, `product_id`, and `category_id`.

## Success criteria

- **SC-001**: every section edit link opens the intended editor and the back link returns to the real section list.
- **SC-002**: add/reorder/duplicate/visibility operations persist without corrupting positions.
- **SC-003**: all currently visible supported sections appear on the public storefront in saved order.
- **SC-004**: hidden sections are not returned by the public Data API and are not rendered.
- **SC-005**: build and storefront verification pass; unknown types/configs do not crash storefront boot.

## Assumptions and unresolved questions

- Existing `is_visible` remains the publish switch for this phase. A separate draft/publish workflow requires a later approved data model.
- The live DB check constraint is authoritative. The editor's extra `lookbook` option is not present in the live type constraint and must not be offered until a migration is specified.
