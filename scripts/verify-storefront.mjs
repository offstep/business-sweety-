// Vérification du storefront réellement servi : le HTML/CSS d'origine fourni par le propriétaire,
// raccordé à l'adaptateur Supabase, sans reconstruire son identité visuelle.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const htmlPath = 'public/sweety-new/index.html';
const cssPath = 'public/sweety-new/styles.css';
const appPath = 'public/sweety-new/app.js';
const backendPath = 'public/sweety-backend.js';
const configPath = 'public/storefront-config.js';
const loginHtmlPath = 'public/sweety-new/login.html';
const loginJsPath = 'public/sweety-new/login.js';
const profileMigrationPath = 'supabase/migrations/20261230130000_add_customer_delivery_profiles.sql';
for (const path of [htmlPath, cssPath, appPath, backendPath, configPath, loginHtmlPath, loginJsPath, profileMigrationPath]) {
  if (!fs.existsSync(path)) throw new Error(`Fichier storefront manquant : ${path}`);
}
const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');
const app = fs.readFileSync(appPath, 'utf8');
const backend = fs.readFileSync(backendPath, 'utf8');
const config = fs.readFileSync(configPath, 'utf8');
const loginHtml = fs.readFileSync(loginHtmlPath, 'utf8');
const loginJs = fs.readFileSync(loginJsPath, 'utf8');

if (!html.includes('<div id="app"></div>') || !html.includes('href="styles.css"') || !/src="app\\.js(?:\\?[^\"]*)?"/.test(html)) {
  throw new Error('Le HTML original fourni dans le ZIP doit rester le point d’entrée du storefront.');
}
if (!html.includes('../storefront-config.js')) throw new Error('La configuration publique Supabase doit être chargée par le HTML original.');
if (!css.includes('#app{width:100%;max-width:420px') || !css.includes('.hero{')) {
  throw new Error('La feuille de style originale du ZIP a été remplacée ou altérée.');
}
if (!app.includes('async function boot()') || !app.includes('createSweetyBackend') || !app.includes('loadStoreData()')) {
  throw new Error('Le front original ne charge pas les données depuis l’adaptateur Supabase.');
}
if (!app.includes('function item()') || !app.includes('function go(v,id)') || !app.includes('Produit introuvable')) {
  throw new Error('La navigation et les garde-fous des fiches produits sont absents.');
}
if (!app.includes('orders-create') && !backend.includes('orders-create')) throw new Error('Le parcours de commande Supabase est absent.');
if (!backend.includes('mtn-payment-proof')) throw new Error('Le parcours de preuve MTN est absent.');
if (!app.includes('function account()') || !app.includes('saveCustomerProfile(event)')) throw new Error('Le formulaire de coordonnées client est absent.');
if (!backend.includes('getCustomerProfile') || !backend.includes('saveCustomerProfile')) throw new Error('La persistance Supabase du profil client est absente.');
const profileMigration = fs.readFileSync(profileMigrationPath, 'utf8');
if (!profileMigration.includes('enable row level security') || !profileMigration.includes('auth.uid() = user_id')) throw new Error('Les règles RLS du profil client sont absentes.');
if (!app.includes('login.html') || !loginHtml.includes('id="auth-form"') || !loginHtml.includes('src="login.js"')) throw new Error('La page de connexion client n’est pas raccordée au storefront.');
for (const method of ['signInWithPassword', 'signUp', 'resetPasswordForEmail', 'updateUser', 'signInWithOAuth', 'signOut']) {
  if (!loginJs.includes(method)) throw new Error('Fonction Supabase Auth manquante : ' + method);
}
if (/01 XX XX XX XX|Abomey-Calavi",2500/.test(app)) throw new Error('Un numéro ou tarif fictif du prototype subsiste.');
if (/service_role|sb_secret_|SUPABASE_SERVICE_ROLE/i.test(config)) throw new Error('Une clé Supabase secrète est exposée dans le front.');
if (!config.includes('https://prwxezelazbaiifpntne.supabase.co') || !config.includes('sb_publishable_')) {
  throw new Error('Configuration publique Supabase manquante ou incorrecte.');
}
for (const path of [appPath, backendPath, loginJsPath]) {
  const syntax = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stderr || syntax.stdout);
    process.exit(syntax.status || 1);
  }
}
const frame = fs.readFileSync('src/components/StorefrontFrame.jsx', 'utf8');
if (!frame.includes('sweety-new/index.html')) throw new Error('La vitrine publique ne sert pas le HTML original du ZIP.');

const policies = [
  'Yango ou Gozem',
  '3 jours suivant la réception',
  'essayée à l\'intérieur',
  'portée à l\'extérieur',
  'capture d\'écran',
  'paiement en attente',
  'tentative de fraude délibérée',
  'cadeau',
  'sachet transparent'
];
for (const phrase of policies) {
  if (!app.toLowerCase().includes(phrase.toLowerCase())) {
    throw new Error('Politique publique manquante : ' + phrase);
  }
}
if (!app.includes('"Préparation & service"') || !app.includes('"Paiement"')) {
  throw new Error('Les rubriques de préparation/service et de paiement doivent être accessibles depuis le footer.');
}
if (app.includes('7 jours suivant la réception')) {
  throw new Error('L’ancien délai de retour de 7 jours ne doit plus apparaître.');
}

console.log('✔ HTML/CSS originaux conservés ; catalogue, fiches produits et commandes raccordés à Supabase ; syntaxe JS valide.');
