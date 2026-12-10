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
// CSS storefront : éviter les séquences \\n littérales qui peuvent invalider des règles différemment selon le navigateur.
const styleBlocks = [...html.matchAll(/<style\\b[^>]*>([\\s\\S]*?)<\\/style>/gi)];
if (!styleBlocks.length) throw new Error('Aucun bloc CSS intégré dans storefront.html.');
for (const [index, block] of styleBlocks.entries()) {
  if (block[1].includes('\\\\n')) throw new Error(`CSS storefront : séquence \\\\n littérale détectée dans le bloc ${index + 1}.`);
  const css = block[1].replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');
  const opens = (css.match(/\\{/g) || []).length;
  const closes = (css.match(/\\}/g) || []).length;
  if (opens !== closes) throw new Error(`CSS storefront : accolades déséquilibrées dans le bloc ${index + 1} (${opens} / ${closes}).`);
}

// Contrôle des blocs CSS intégrés : évite les séquences de ligne échappées qui invalident les règles.
const styleBlocks = html.split('<style').slice(1).map((part) => part.slice(part.indexOf('>') + 1, part.indexOf('</style>')));
if (!styleBlocks.length) throw new Error('Aucun bloc CSS intégré dans storefront.html.');
for (const [index, css] of styleBlocks.entries()) {
  if (css.includes(String.fromCharCode(92) + 'n')) throw new Error('CSS storefront : séquence de retour à la ligne littérale détectée dans le bloc ' + (index + 1) + '.');
  const opens = css.split('{').length - 1;
  const closes = css.split('}').length - 1;
  if (opens !== closes) throw new Error('CSS storefront : accolades déséquilibrées dans le bloc ' + (index + 1) + ' (' + opens + ' / ' + closes + ').');
}

const config = fs.readFileSync(configPath, 'utf8');
if (!config.includes('https://prwxezelazbaiifpntne.supabase.co')) throw new Error('URL Supabase de la boutique absente.');
if (!config.includes('sb_publishable_')) throw new Error('Clé publishable Supabase absente.');
if (/service_role|sb_secret_|SUPABASE_SERVICE_ROLE/i.test(config)) throw new Error('Une clé secrète ne doit jamais être exposée dans le front.');
if (/APERÇU DE DÉMONSTRATION|Air Lune|Opale Mule/.test(html)) throw new Error('Des données de démonstration sont encore présentes dans le storefront.');

console.log('✔ Boutique Supabase : module JS valide, configuration publique présente, aucune clé secrète ni donnée de démonstration.');
