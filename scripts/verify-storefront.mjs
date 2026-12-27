// Vérifie le module JavaScript autonome de la boutique publique (copié tel quel par Vite).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const htmlPath = 'public/storefront.html';
const configPath = 'public/storefront-config.js';
if (!fs.existsSync(htmlPath)) throw new Error('public/storefront.html est manquant');
if (!fs.existsSync(configPath)) throw new Error('public/storefront-config.js est manquant');

const html = fs.readFileSync(htmlPath, 'utf8');
const modules = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((m) => /type=["']module["']/.test(m[1]) && !/src=/.test(m[1]));
if (modules.length !== 1) throw new Error('La boutique doit contenir exactement un module JavaScript intégré.');

const check = spawnSync(process.execPath, ['--check', '--input-type=module'], {
  input: modules[0][2], encoding: 'utf8'
});
if (check.status !== 0) {
  process.stderr.write(check.stderr || check.stdout);
  process.exit(check.status || 1);
}
const config = fs.readFileSync(configPath, 'utf8');
if (!config.includes('https://prwxezelazbaiifpntne.supabase.co')) throw new Error('URL Supabase de la boutique absente.');
if (!config.includes('sb_publishable_')) throw new Error('Clé publishable Supabase absente.');
if (/service_role|sb_secret_|SUPABASE_SERVICE_ROLE/i.test(config)) throw new Error('Une clé secrète ne doit jamais être exposée dans le front.');
if (/APERÇU DE DÉMONSTRATION|Air Lune|Opale Mule/.test(html)) throw new Error('Des données de démonstration sont encore présentes dans le storefront.');
if (!html.includes('mediaMetadata=') || !html.includes('metadataForMedia')) throw new Error('Le storefront ne consomme pas les métadonnées partagées de la médiathèque.');
if (!html.includes('safeText(it.title)')) throw new Error('Les titres de médias ne sont pas échappés avant rendu HTML.');
if (!html.includes("from('home_sections')") || !html.includes('drawHomeSections') || !html.includes('id="dynamicHomeSections"')) throw new Error('Les sections administrables ne sont pas connectées au storefront.');
if (!html.includes('homeSectionsResult.error?[]')) throw new Error('Le storefront doit conserver son fallback statique si les sections dynamiques échouent.');
if (/Données de démonstration|data de démonstration/i.test(html)) throw new Error('Une mention obsolète de données de démonstration subsiste.');
const app = fs.readFileSync('src/App.jsx', 'utf8');
if (!app.includes('path="section/:id"') || !app.includes('SectionEdit')) throw new Error('La route de modification des sections est absente.');

if (!html.includes('id="catalogue"') || !html.includes('class="sec catalogue-title"')) throw new Error('Le catalogue premium principal est absent.');
if (!html.includes('Le style commence ici.') || !html.includes('Explore les sneakers et toutes nos autres catégories.')) throw new Error('Le contenu principal du storefront Sweety est absent.');
if (!html.includes('#grid .rail') || !html.includes('grid-template-columns:repeat(2,minmax(0,1fr))')) throw new Error('La grille catalogue responsive est absente.');
if (!html.includes('--bg:#130e0b') || !html.includes('--cream:#f4e9dc')) throw new Error('Le design system Sweety 006 est absent.');
if (!html.includes('class="intro-cta"') || !html.includes('Explorer le catalogue')) throw new Error('Le CTA principal vers le catalogue est absent.');
if (!html.includes('#grid .rail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))')) throw new Error('La grille catalogue desktop du design 006 est absente.');
if (!html.includes('@media(max-width:760px)') || !html.includes('#grid .rail{grid-template-columns:repeat(2,minmax(0,1fr))')) throw new Error('La grille catalogue mobile du design 006 est absente.');
if (!html.includes('.variant-picker') || !html.includes('.product-thumbs') || !html.includes('#cd .pad')) throw new Error('Les surfaces produit ou panier du design 006 sont absentes.');
if (!html.includes('data-a="cart"') || !html.includes('data-a="favs"') || !html.includes('id="pd"') || !html.includes('id="cd"')) throw new Error('Les points d’entrée du commerce sont absents.');
if (!html.includes('prefers-reduced-motion:reduce')) throw new Error('Le respect de prefers-reduced-motion est absent.');
if (html.includes('/* Sweety Business — identité premium espresso / crème */')) throw new Error('L’ancien bloc de thème contradictoire n’a pas été remplacé.');
// Le nouveau storefront statique reste isolé et doit être syntaxiquement valide.
for (const path of ['public/sweety-new/app.js', 'public/sweety-backend.js']) {
  const syntax = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stderr || syntax.stdout);
    process.exit(syntax.status || 1);
  }
}
const prototypeHtml = fs.readFileSync('public/sweety-new/index.html', 'utf8');
const prototypeApp = fs.readFileSync('public/sweety-new/app.js', 'utf8');
const backendAdapter = fs.readFileSync('public/sweety-backend.js', 'utf8');
if (!prototypeHtml.includes('../storefront-config.js') || !prototypeApp.includes('createSweetyBackend') || !backendAdapter.includes('orders-create')) throw new Error('Le nouveau storefront n’est pas raccordé à la configuration et à l’adaptateur Supabase.');
if (prototypeApp.includes('01 XX XX XX XX') || prototypeApp.includes('Abomey-Calavi",2500')) throw new Error('Une coordonnée ou un tarif fictif subsiste dans le nouveau storefront.');
console.log('✔ Boutique Supabase : module JS valide, configuration publique présente, aucune clé secrète ni donnée de démonstration.');
