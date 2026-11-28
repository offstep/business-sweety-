// Contrôle automatique avant le build : "npm run verify" (lancé aussi par "npm run build").
// Sans dépendance. Échoue (code 1) seulement sur de vraies erreurs de build ; les avertissements n'arrêtent rien.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warns = [];
const err = (f, m) => errors.push(`${f} : ${m}`);
const warn = (f, m) => warns.push(`${f} : ${m}`);

const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' || e.name === 'dist' ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)])) : []);
const rel = (f) => path.relative(root, f).split(path.sep).join('/');
const read = (f) => fs.readFileSync(f, 'utf8');

// Résolution sensible à la casse (GitHub/Linux) : "Home.jsx" ≠ "home.jsx"
function resolveExact(base) {
  const tries = [base, `${base}.js`, `${base}.jsx`, path.join(base, 'index.js'), path.join(base, 'index.jsx')];
  for (const t of tries) {
    const parts = path.relative(root, t).split(path.sep);
    let cur = root, ok = true;
    for (const p of parts) {
      if (!fs.existsSync(cur) || !fs.readdirSync(cur).includes(p)) { ok = false; break; }
      cur = path.join(cur, p);
    }
    if (ok && fs.statSync(cur).isFile()) return cur;
  }
  return null;
}

const exportsOf = (code) => {
  const names = new Set();
  let star = false, def = /export\s+default\b/.test(code);
  for (const m of code.matchAll(/export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z0-9_$]+)/g)) names.add(m[1]);
  for (const m of code.matchAll(/export\s*\{([^}]*)\}/g)) m[1].split(',').forEach((x) => { const n = x.trim().split(/\s+as\s+/).pop(); if (n === 'default') def = true; else if (n) names.add(n); });
  if (/export\s*\*\s*from/.test(code)) star = true;
  return { names, def, star };
};

// 1. Structure : fichiers mal placés ou doublons
for (const f of fs.readdirSync(root)) {
  if (/\.(jsx?|css)$/.test(f) && f !== 'vite.config.js') err(f, 'fichier source à la racine : il doit être dans src/ (voir LISEZ-MOI.md)');
  if (/\.zip$/i.test(f)) warn(f, 'archive à la racine du dépôt : à supprimer');
}
const files = walk(path.join(root, 'src'));
for (const f of files) if (/\(\d+\)|\s/.test(path.basename(f))) err(rel(f), 'nom de fichier avec espace ou « (1) » : renomme-le (doublon d\'envoi ?)');

// 2. Fichiers JS/JSX
const used = { tables: new Set(), env: new Set() };
for (const f of files.filter((x) => /\.jsx?$/.test(x))) {
  const code = read(f);
  const r = rel(f);
  if (/from\s+['"]next\//.test(code) || /['"]use (client|server)['"]/.test(code)) err(r, 'reste de Next.js (next/…, "use client"/"use server")');
  if (/service_role/i.test(code)) err(r, 'clé service_role interdite dans le navigateur');
  if (/process\.env/.test(code)) err(r, 'process.env n\'existe pas avec Vite : utilise import.meta.env.VITE_…');
  if (/NEXT_PUBLIC_/.test(code)) err(r, 'variable NEXT_PUBLIC_… : renomme en VITE_…');
  if (/BrowserRouter/.test(code)) err(r, 'BrowserRouter provoque des 404 sur GitHub Pages : utilise HashRouter');
  for (const m of code.matchAll(/import\.meta\.env\.([A-Z0-9_]+)/g)) {
    used.env.add(m[1]);
    if (!/^(VITE_|BASE_URL$|PROD$|DEV$|MODE$)/.test(m[1])) err(r, `import.meta.env.${m[1]} n'est pas exposé par Vite (préfixe VITE_ obligatoire)`);
  }
  for (const m of code.matchAll(/\.from\(\s*['"]([a-z_]+)['"]\s*\)/g)) used.tables.add(m[1]);

  for (const m of code.matchAll(/import\s+([^;'"]*?)\s+from\s+['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const clause = m[1], spec = m[2];
    if (/\.(css|png|jpg|svg|webp)$/.test(spec)) continue;
    const target = resolveExact(path.resolve(path.dirname(f), spec));
    if (!target) { err(r, `import introuvable ou mauvaise casse : ${spec}`); continue; }
    if (!/\.jsx?$/.test(target)) continue;
    const ex = exportsOf(read(target));
    const def = /^([A-Za-z0-9_$]+)\s*(,|$)/.exec(clause.trim());
    if (def && !ex.def && !ex.star) err(r, `${spec} n'a pas d'export par défaut (import ${def[1]})`);
    const named = /\{([^}]*)\}/.exec(clause);
    if (named && !ex.star) for (const n of named[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
      if (!ex.names.has(n)) err(r, `${spec} n'exporte pas « ${n} »`);
    }
  }
  for (const m of code.matchAll(/import\s+['"](\.{1,2}\/[^'"]+)['"]/g)) {
    if (!fs.existsSync(path.resolve(path.dirname(f), m[1]))) err(r, `fichier introuvable : ${m[1]}`);
  }
}

// 3. CSS : accolades équilibrées
for (const f of files.filter((x) => x.endsWith('.css'))) {
  const c = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
  const d = (c.match(/\{/g) || []).length - (c.match(/\}/g) || []).length;
  if (d !== 0) err(rel(f), `accolades déséquilibrées (${d > 0 ? '+' : ''}${d})`);
}

// 4. Fichiers racine
for (const j of ['package.json', 'public/manifest.webmanifest']) {
  if (fs.existsSync(path.join(root, j))) { try { JSON.parse(read(path.join(root, j))); } catch (e) { err(j, `JSON invalide (${e.message})`); } }
}
if (!fs.existsSync(path.join(root, 'index.html'))) err('index.html', 'manquant à la racine');
else if (!fs.existsSync(path.join(root, 'src/main.jsx'))) err('src/main.jsx', 'manquant (index.html le charge)');
if (fs.existsSync(path.join(root, 'public/manifest.webmanifest'))) {
  for (const i of JSON.parse(read(path.join(root, 'public/manifest.webmanifest'))).icons || []) {
    if (!fs.existsSync(path.join(root, 'public', i.src))) err('public/manifest.webmanifest', `icône manquante : public/${i.src}`);
  }
}
if (fs.existsSync(path.join(root, '.env.example'))) {
  const doc = read(path.join(root, '.env.example'));
  for (const v of used.env) if (v.startsWith('VITE_') && !doc.includes(v)) warn('.env.example', `${v} est utilisée mais non documentée`);
}

// Rapport
console.log(`\nContrôle du projet : ${files.length} fichiers dans src/`);
console.log(`Tables Supabase utilisées : ${[...used.tables].sort().join(', ') || '(aucune)'}`);
console.log(`Variables VITE_ utilisées : ${[...used.env].filter((v) => v.startsWith('VITE_')).sort().join(', ') || '(aucune)'}`);
warns.forEach((w) => console.log(`⚠  ${w}`));
if (errors.length) {
  console.log(`\n✖ ${errors.length} erreur(s) :`);
  errors.forEach((e) => console.log(`  - ${e}`));
  process.exit(1);
}
console.log('\n✔ Tout est cohérent (imports, exports, casse, Next.js, secrets, routage).');
