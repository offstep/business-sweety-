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
if (!html.includes('data-a="checkout"') || html.includes('Commander sur WhatsApp')) throw new Error('Le panier doit ouvrir le checkout et ne plus proposer une commande WhatsApp.');
if (!html.includes("from('delivery_zones')") || !html.includes('window.SWEETY_CHECKOUT')) throw new Error('Les zones actives doivent être chargées depuis la configuration existante.');
if (!html.includes('name="name"') || !html.includes('name="phone"') || html.includes('name="email"')) throw new Error('Le checkout doit demander nom et téléphone, sans e-mail.');
if (!html.includes('create_cash_pickup') || !html.includes('create_mtn_manual') || !html.includes('pending_verification')) throw new Error('Les paiements retrait espèces et MTN doivent conserver le flux sécurisé.');
if (!html.includes("/functions/v1/mtn-payment-proof") || !html.includes('paymentToken')) throw new Error('Le dépôt de preuve MTN doit utiliser le jeton sécurisé.');
if (!html.includes("/functions/v1/orders-create") || !html.includes('zone_id:z.id')) throw new Error('La commande doit passer par l’Edge Function avec la zone sélectionnée.');
if (!html.includes('data-a="checkout"') || html.includes('Commander sur WhatsApp')) throw new Error('Le panier doit ouvrir le checkout et ne plus proposer une commande WhatsApp.');
if (!html.includes("from('delivery_zones')") || !html.includes('window.SWEETY_CHECKOUT')) throw new Error('Les zones actives doivent être chargées sans modifier leur configuration.');
if (!html.includes('name="name"') || !html.includes('name="phone"') || html.includes('name="email"')) throw new Error('Le checkout doit demander nom et téléphone, sans e-mail.');
if (!html.includes('create_cash_pickup') || !html.includes('create_mtn_manual') || !html.includes('pending_verification')) throw new Error('Les paiements retrait espèces et MTN doivent conserver le flux sécurisé.');
if (!html.includes("/functions/v1/mtn-payment-proof") || !html.includes('paymentToken')) throw new Error('Le dépôt de preuve MTN doit utiliser le jeton sécurisé.');
if (!html.includes("/functions/v1/orders-create") || !html.includes('zone_id:z.id')) throw new Error('La commande doit passer par l’Edge Function avec la zone sélectionnée.');
if (!html.includes('homeSectionsResult.error?[]')) throw new Error('Le storefront doit conserver son fallback statique si les sections dynamiques échouent.');
if (/Données de démonstration|data de démonstration/i.test(html)) throw new Error('Une mention obsolète de données de démonstration subsiste.');
const app = fs.readFileSync('src/App.jsx', 'utf8');
if (!app.includes('path="section/:id"') || !app.includes('SectionEdit')) throw new Error('La route de modification des sections est absente.');

console.log('✔ Boutique Supabase : module JS valide, configuration publique présente, aucune clé secrète ni donnée de démonstration.');
