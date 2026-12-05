# Format de paquet de thème Sweety

Un paquet comprend `theme.json` et des ressources dans `assets/`. Il est déclaratif : aucun JavaScript, HTML exécutable, script, PHP ou secret n'est accepté.

## Exemple de manifest
```json
{
  "schemaVersion": 1,
  "slug": "horizon-inspired",
  "name": "Horizon Inspired",
  "version": "1.0.0",
  "assets": ["assets/hero.webp"],
  "sections": [
    {"id":"main-hero","type":"hero","enabled":true,"settings":{"title":"Nouvelle saison","image":"assets/hero.webp"}},
    {"id":"editorial-look","type":"image_text","enabled":true,"settings":{"title":"Le look du moment"}}
  ],
  "templates": {"home":["main-hero","editorial-look"]},
  "settings": {"colors":{"background":"#f7f5f1","text":"#171717","accent":"#b18b70"}}
}
```

Types : `announcement`, `hero`, `image`, `image_text`, `rich_text`, `collection`, `product_grid`, `video`, `gallery`, `testimonials`, `faq`, `newsletter`, `custom_links`, `spacer`.

## Pipeline
1. Valider le manifest (version, types de sections, chemins, absence de code exécutable).
2. Créer une entrée dans `public.store_themes`.
3. Envoyer les ressources dans le bucket privé `store-themes`, sous le dossier UUID du thème.
4. Garder le thème en état `installed` jusqu'à activation explicite.
5. Activer via la fonction transactionnelle `activate_store_theme` (un seul thème actif).
6. Les visiteurs ne lisent que le manifest et les ressources du thème actif.

Les tables produits, commandes, clients, paiements et profils restent indépendantes. Le moteur de rendu devra convertir les sections en composants React autorisés, sans jamais exécuter le paquet.
