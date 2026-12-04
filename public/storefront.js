'use strict';
/* Storefront Sweety — JavaScript vanilla. Données : Supabase (clé publique de storefront-config.js, lecture seule + RPC create_order). */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n).toLocaleString('fr-FR') + ' FCFA';
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } }
};
const by = (rows, k) => rows.reduce((m, r) => ((m[r[k]] ??= []).push(r), m), {});
const byNum = (a, b) => String(a).localeCompare(String(b), 'fr', { numeric: true });

const cfg = window.SWEETY_SUPABASE_CONFIG;
const sb = window.supabase.createClient(cfg.url, cfg.publishableKey);
let P = [], CATS = [], ZONES = [], S = null;
let cart = store.get('sw-cart', []); // même clé et même forme que l'ancien storefront

/* ---------- Données ---------- */
async function load() {
  const rs = await Promise.all([
    sb.from('products').select('id,category_id,name,description,price,is_active,is_popular,created_at').eq('is_active', true).order('created_at', { ascending: false }),
    sb.from('categories').select('id,name,position').eq('is_active', true).order('position'),
    sb.from('product_images').select('product_id,url,position').order('position'),
    sb.from('option_types').select('id,product_id,name,kind,position').order('position'),
    sb.from('option_values').select('id,option_type_id,label,color_hex,is_available,position').order('position'),
    sb.from('product_variant_size_availability').select('product_id,color_value_id,size_value_id,is_available'),
    sb.from('delivery_zones').select('id,name,fee,is_pickup').eq('is_active', true)
  ]);
  rs.forEach(r => { if (r.error) throw r.error; });
  const [prods, cats, imgs, types, vals, avail, zones] = rs.map(r => r.data || []);
  const catName = Object.fromEntries(cats.map(c => [c.id, c.name]));
  const I = by(imgs, 'product_id'), T = by(types, 'product_id'), V = by(vals, 'option_type_id'), A = by(avail, 'product_id');
  P = prods.map(r => {
    const opts = (T[r.id] || []).map(t => ({ ...t, values: V[t.id] || [] }));
    const sizeOpt = opts.find(o => /pointure|taille|size/i.test(o.name));
    const colorOpt = opts.find(o => o.kind === 'color' || /couleur|color/i.test(o.name));
    const sizes = sizeOpt?.values || [], rows = A[r.id] || [];
    const images = (I[r.id] || []).map(i => i.url).filter(Boolean);
    const colorVals = colorOpt?.values.length ? colorOpt.values : [{ id: null, label: 'Unique' }];
    const colors = colorVals.map((c, i) => {
      const ok = rows.length ? new Set(rows.filter(v => v.color_value_id === c.id && v.is_available).map(v => v.size_value_id)) : null;
      return { label: c.label, hex: c.color_hex, image: images[i] || images[0] || '',
        sizes: sizes.filter(s => s.is_available && (!ok || ok.has(s.id))).map(s => String(s.label)) };
    });
    const extra = {};
    opts.filter(o => o !== sizeOpt && o !== colorOpt && o.values.length === 1).forEach(o => { extra[o.name] = o.values[0].label; });
    return { id: r.id, name: r.name, cat: catName[r.category_id] || 'Chaussures', price: Number(r.price) || 0, date: r.created_at,
      pop: !!r.is_popular, desc: r.description || '', images, colors, allSizes: sizes.map(s => String(s.label)).sort(byNum),
      sizeName: sizeOpt?.name || 'Pointure', colorName: colorOpt?.name || null, extra, sale: null };
  }).filter(p => p.price > 0);
  CATS = [...new Set(P.map(p => p.cat))];
  ZONES = zones.map(z => ({ id: z.id, name: z.is_pickup ? z.name + ' (retrait)' : z.name, fee: Number(z.fee) || 0 }));
  cart = cart.filter(l => P.some(p => p.id === l.id)); saveCart();
}

/* ---------- Panier ---------- */
const count = () => cart.reduce((n, l) => n + l.q, 0);
const sum = () => cart.reduce((t, l) => t + l.price * l.q, 0);
function saveCart() { store.set('sw-cart', cart); header(); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }
function addToCart() {
  const { p, c, s, q } = S, col = p.colors[c], k = `${p.id}|${col.label}|${s}`, f = cart.find(l => l.k === k);
  if (f) f.q = Math.min(99, f.q + q);
  else cart.push({ k, id: p.id, n: p.name, price: p.price, c: col.label, s, q, image: col.image || p.images[0] || '',
    options: { ...p.extra, [p.sizeName]: s, ...(p.colorName ? { [p.colorName]: col.label } : {}) } });
  saveCart();
}

/* ---------- Gabarits ---------- */
const img = (src, alt) => src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : '<span class="noimg">Photo à venir</span>';
const card = p => `<a class="card" href="#/produit/${esc(p.id)}"><div class="tile">${img(p.images[0], p.name)}</div><h3>${esc(p.name)}</h3><p class="price">${fmt(p.price)}</p></a>`;
const grid = l => l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<p class="empty">Aucun produit ne correspond.</p>';
const sec = (title, body, link) => `<section class="sec"><div class="sh"><h2>${title}</h2>${link ? `<a href="${link}">Tout voir</a>` : ''}</div>${body}</section>`;
const empty = (t, b = 'Voir le catalogue', to = '#/catalogue') => `<div class="empty"><p>${t}</p><a class="btn" href="${to}">${b}</a></div>`;

function header() {
  const n = count(), h = location.hash;
  $('#hd').innerHTML = `<div class="wrap"><a class="brand" href="#/">SWEETY</a><nav aria-label="Navigation">
    <a href="#/catalogue" ${h.startsWith('#/catalogue') ? 'aria-current="page"' : ''}>Catalogue</a>
    <a class="bag" href="#/panier" aria-label="Panier, ${n} article${n > 1 ? 's' : ''}">Panier${n ? `<span class="badge">${n}</span>` : ''}</a></nav></div>`;
}
$('#ft').innerHTML = '<div class="wrap"><b>SWEETY</b><span>Sneakers et essentiels du quotidien</span><a href="#/catalogue">Catalogue</a></div>';

/* ---------- Accueil : une fonction par section, réordonnables dans SECTIONS ---------- */
const sections = {
  hero: () => `<div class="wrap"><div class="hero"><img src="images/inspiration/4bc04f187820c590191b638a75610f46.jpg" alt="Sneakers New Balance gris clair et blanc" fetchpriority="high"><div><span class="kicker">SÉLECTION SWEETY</span><h1>Le confort prend une nouvelle allure.</h1><p>Des lignes iconiques, un style affirmé.</p><a class="btn" href="#/catalogue">Découvrir la sélection</a></div></div></div>`,
  news: () => P.length ? sec('Nouveautés', grid([...P].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4)), '#/catalogue') : '',
  trend: () => { const l = P.filter(p => p.pop).slice(0, 4); return l.length ? sec('Produits tendance', grid(l), '#/catalogue') : ''; },
  collections: () => CATS.length ? sec('Collections', `<div class="cols">${CATS.map(c => {
    const l = P.filter(p => p.cat === c);
    return `<a class="col" href="#/catalogue/${encodeURIComponent(c)}"><div class="tile">${img(l[0].images[0], c)}</div><b>${esc(c)}</b><br><small class="muted">${l.length} modèle${l.length > 1 ? 's' : ''}</small></a>`;
  }).join('')}</div>`) : '',
  edito: () => sec('Notre univers', `<div class="edito"><div><h3>Pensées pour durer</h3><p class="muted">Des matières choisies, une coupe confortable et des couleurs qui s’accordent à toutes vos tenues.</p></div><div><h3>Votre pointure, notre priorité</h3><p class="muted">Une pointure absente dans une couleur ? Nous vous montrons celles où elle existe.</p></div></div>
    <div class="looks" style="margin-top:14px">${['4bc04f187820c590191b638a75610f46', '4d035a6859e8306bc426eb0eca75ec63', '4de5ab35de32e94343aa5664f2895620', '5b34f30b25a76a2c15bcba471dcffac4', '61c02e7215b9e361788ff90b1bc32981', '70b4c5df1eda34c8915c2b4dfae92971'].map(f => `<img src="images/inspiration/${f}.jpg" alt="Inspiration sneakers" loading="lazy">`).join('')}</div>`),
  promo: () => { const l = P.filter(p => p.sale); return l.length ? sec('Promotions', grid(l.slice(0, 4))) : ''; } // affiché seulement si des produits ont un prix promo
};
const SECTIONS = ['hero', 'news', 'trend', 'collections', 'edito', 'promo'];
const homePage = () => SECTIONS.map(k => k === 'hero' ? sections[k]() : `<div class="wrap">${sections[k]()}</div>`).join('');

/* ---------- Catalogue ---------- */
function cataloguePage(cat = '') {
  const draw = () => {
    const q = ($('#q')?.value || '').trim().toLowerCase();
    $('#list').innerHTML = grid(P.filter(p => (!cat || p.cat === cat) && p.name.toLowerCase().includes(q)));
  };
  setTimeout(() => { draw(); $('#q').addEventListener('input', draw); });
  return `<div class="wrap sec"><div class="sh"><h2>${esc(cat || 'Catalogue')}</h2></div>
    <input class="search" id="q" type="search" placeholder="Rechercher un modèle" aria-label="Rechercher">
    <div class="chips" style="margin-bottom:16px"><a class="chip" style="display:grid;place-items:center" href="#/catalogue" aria-pressed="${!cat}">Tout</a>${CATS.map(c => `<a class="chip" style="display:grid;place-items:center" href="#/catalogue/${encodeURIComponent(c)}" aria-pressed="${c === cat}">${esc(c)}</a>`).join('')}</div><div id="list"></div></div>`;
}

/* ---------- Fiche produit ---------- */
function productPage(id) {
  const p = P.find(x => String(x.id) === id);
  if (!p) return empty('Produit introuvable.');
  S = { p, c: 0, s: null, q: 1, i: null };
  const rel = P.filter(x => x.id !== p.id && x.cat === p.cat).slice(0, 4);
  return `<div class="wrap"><div class="pdp" id="pdp">${pdp()}</div>${rel.length ? sec('Vous aimerez aussi', grid(rel)) : ''}</div>`;
}
function pdp() {
  const { p, c, s, q } = S, col = p.colors[c], ok = !!s && col.sizes.includes(s);
  const main = S.i != null ? p.images[S.i] : col.image;
  const others = s && !ok ? p.colors.map((x, i) => [x, i]).filter(([x]) => x.sizes.includes(s)) : [];
  return `<div><div class="main">${img(main, p.name)}</div>
    ${p.images.length > 1 ? `<div class="strip" role="group" aria-label="Photos">${p.images.map((u, i) => `<button class="thumb" data-act="img" data-i="${i}" aria-pressed="${main === u}" aria-label="Photo ${i + 1}">${img(u, '')}</button>`).join('')}</div>` : ''}</div>
  <div><h1>${esc(p.name)}</h1><p class="muted" style="margin:4px 0">${esc(p.cat)}</p><p class="big">${fmt(p.price)}</p>${p.desc ? `<p class="muted">${esc(p.desc)}</p>` : ''}
    ${p.colors.length > 1 || col.label !== 'Unique' ? `<div class="label">${esc(p.colorName || 'Couleur')} : ${esc(col.label)}</div>
    <div class="variants" role="group" aria-label="Couleurs">${p.colors.map((x, i) => `<button class="variant${x.sizes.length ? '' : ' off'}" data-act="color" data-i="${i}" aria-pressed="${i === c}" aria-label="${esc(x.label)}${x.sizes.length ? '' : ', épuisée'}"><span>${img(x.image, x.label)}</span>${esc(x.label)}</button>`).join('')}</div>` : ''}
    <div class="label">${esc(p.sizeName)}</div>
    <div class="chips" role="group" aria-label="${esc(p.sizeName)}">${p.allSizes.map(z => `<button class="chip${col.sizes.includes(z) ? '' : ' off'}" data-act="size" data-v="${esc(z)}" aria-pressed="${z === s}">${esc(z)}</button>`).join('')}</div>
    ${s && !ok ? `<div class="note" role="status">${esc(p.sizeName)} ${esc(s)} indisponible en ${esc(col.label)}.${others.length ? ` Disponible en :<br>${others.map(([x, i]) => `<button data-act="color" data-i="${i}">${esc(x.label)}</button>`).join('')}` : ' Elle n’existe dans aucune couleur.'}</div>` : ''}
    <div class="buy"><div class="qty"><button data-act="qty" data-d="-1" aria-label="Moins">−</button><span>${q}</span><button data-act="qty" data-d="1" aria-label="Plus">+</button></div>
      <button class="btn ghost" data-act="add" ${ok ? '' : 'disabled'}>${s ? (ok ? 'Ajouter au panier' : 'Indisponible') : 'Choisissez une pointure'}</button>
      <button class="btn" data-act="buy" ${ok ? '' : 'disabled'}>Acheter maintenant</button></div></div>`;
}

/* ---------- Panier ---------- */
function cartPage() {
  if (!cart.length) return `<div class="wrap">${empty('Votre panier est vide.')}</div>`;
  return `<div class="narrow"><h2>Panier</h2>${cart.map((l, i) => `<div class="line"><div class="tile">${img(l.image, l.n)}</div>
    <div><b>${esc(l.n)}</b><br><small>${esc(l.c)} · ${esc(l.s)}</small><br><button class="rm" data-act="rm" data-i="${i}">Supprimer</button></div>
    <div style="text-align:right"><b>${fmt(l.price * l.q)}</b><div class="qty" style="margin-top:6px"><button data-act="cq" data-i="${i}" data-d="-1" aria-label="Moins">−</button><span>${l.q}</span><button data-act="cq" data-i="${i}" data-d="1" aria-label="Plus">+</button></div></div></div>`).join('')}
    <div class="total"><span>Sous-total</span><span>${fmt(sum())}</span></div><p class="muted">Frais de livraison calculés à l’étape suivante.</p>
    <a class="btn" style="width:100%" href="#/commande">Passer la commande</a></div>`;
}

/* ---------- Commande : création réelle via la fonction Supabase create_order (aucun paiement en ligne) ---------- */
function checkoutPage() {
  if (!cart.length) return `<div class="wrap">${empty('Votre panier est vide.')}</div>`;
  const f = (id, label, extra = '') => `<label class="field">${label}<input id="${id}" name="${id}" ${extra}><span class="err" id="e-${id}"></span></label>`;
  return `<div class="narrow"><h2>Commande</h2><form id="order" novalidate>
    <div class="box"><h3>Vos informations</h3>${f('nom', 'Nom complet', 'autocomplete="name"')}${f('tel', 'Téléphone', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+229…"')}</div>
    <div class="box"><h3>Livraison</h3>${f('ville', 'Ville', 'autocomplete="address-level2"')}${f('quartier', 'Quartier')}${f('adr', 'Adresse complète', 'autocomplete="street-address"')}
      <label class="field">Instructions (facultatif)<textarea id="note"></textarea></label>
      ${ZONES.length ? `<label class="field">Mode de livraison<select id="zone">${ZONES.map(z => `<option value="${esc(z.id)}">${esc(z.name)} — ${z.fee ? fmt(z.fee) : 'gratuit'}</option>`).join('')}</select></label>` : ''}</div>
    <div class="box"><h3>Récapitulatif</h3>${cart.map(l => `<div style="display:flex;justify-content:space-between;gap:10px"><span>${l.q} × ${esc(l.n)} <small class="muted">(${esc(l.c)}, ${esc(l.s)})</small></span><span>${fmt(l.price * l.q)}</span></div>`).join('')}
      <div class="total"><span>Total articles</span><span>${fmt(sum())}</span></div><p class="muted" style="margin:0">Livraison ajoutée au total confirmé. Le règlement se fait avec la boutique, aucun paiement n’est pris en ligne.</p></div>
    <p class="err" id="e-form" role="alert"></p><button class="btn" style="width:100%" id="send">Confirmer la commande</button></form></div>`;
}
async function submitOrder(ev) {
  ev.preventDefault();
  const v = id => ($('#' + id)?.value || '').trim(), digits = v('tel').replace(/\D/g, ''), errs = {};
  if (v('nom').length < 3) errs.nom = 'Saisissez votre nom complet.';
  if (digits.length < 8 || digits.length > 15) errs.tel = 'Numéro invalide.';
  if (v('ville').length < 2) errs.ville = 'Indiquez la ville.';
  if (v('quartier').length < 2) errs.quartier = 'Indiquez le quartier.';
  if (v('adr').length < 5) errs.adr = 'Saisissez l’adresse complète.';
  ['nom', 'tel', 'ville', 'quartier', 'adr'].forEach(k => { $('#e-' + k).textContent = errs[k] || ''; });
  if (Object.keys(errs).length) return $('#' + Object.keys(errs)[0]).focus();
  const btn = $('#send'); btn.disabled = true; btn.textContent = 'Envoi…'; $('#e-form').textContent = '';
  try {
    const { data, error } = await sb.rpc('create_order', { p: {
      customer: { name: v('nom'), phone: v('tel'), city: v('ville'), district: v('quartier'), address: [v('adr'), v('note')].filter(Boolean).join(' — ') },
      zone_id: $('#zone')?.value || null,
      items: cart.map(l => ({ product_id: l.id, qty: l.q, options: l.options, supplements: [] }))
    } });
    if (error) throw error;
    store.set('sw-last-order', { no: data.order_number, total: Number(data.total), lines: cart, addr: [v('adr'), v('quartier'), v('ville')].join(', ') });
    cart = []; saveCart(); location.hash = '#/confirmation';
  } catch (e) {
    $('#e-form').textContent = e.message || 'La commande n’a pas pu être enregistrée. Réessayez.';
    btn.disabled = false; btn.textContent = 'Confirmer la commande';
  }
}
function confirmPage() {
  const o = store.get('sw-last-order', null);
  if (!o) return `<div class="wrap">${empty('Aucune commande à afficher.', 'Retour à la boutique', '#/')}</div>`;
  return `<div class="narrow" style="text-align:center"><h1>Merci pour votre commande !</h1><p class="muted">Elle est enregistrée. La boutique vous contacte pour la livraison et le règlement.</p>
    <div class="box" style="text-align:left"><p style="margin:0"><small class="muted">Numéro de commande</small><br><b>${esc(o.no)}</b></p><p><small class="muted">Montant total</small><br><b>${fmt(o.total)}</b></p><p style="margin:0"><small class="muted">Livraison</small><br>${esc(o.addr)}</p></div>
    <div class="box" style="text-align:left">${o.lines.map(l => `<div style="display:flex;justify-content:space-between;gap:10px"><span>${l.q} × ${esc(l.n)} <small class="muted">(${esc(l.c)}, ${esc(l.s)})</small></span></div>`).join('')}</div>
    <a class="btn" href="#/catalogue">Continuer mes achats</a></div>`;
}

/* ---------- Événements et routeur ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const { act, i, v, d } = b.dataset;
  if (S && ['img', 'color', 'size', 'qty', 'add', 'buy'].includes(act)) {
    if (act === 'img') S.i = +i;
    if (act === 'color') { S.c = +i; S.i = null; }
    if (act === 'size') S.s = v;
    if (act === 'qty') S.q = Math.max(1, Math.min(99, S.q + +d));
    if (act === 'add' || act === 'buy') { addToCart(); if (act === 'buy') return void (location.hash = '#/commande'); toast('Ajouté au panier'); }
    $('#pdp').innerHTML = pdp();
  } else if (act === 'cq') { cart[+i].q = Math.max(1, Math.min(99, cart[+i].q + +d)); saveCart(); $('#app').innerHTML = cartPage(); }
  else if (act === 'rm') { cart.splice(+i, 1); saveCart(); $('#app').innerHTML = cartPage(); }
});
document.addEventListener('submit', e => { if (e.target.id === 'order') submitOrder(e); });

const routes = [[/^\/produit\/(.+)$/, productPage], [/^\/catalogue(?:\/(.*))?$/, cataloguePage], [/^\/panier$/, cartPage], [/^\/commande$/, checkoutPage], [/^\/confirmation$/, confirmPage], [/^\/?$/, homePage]];
function route() {
  const path = decodeURIComponent(location.hash.slice(1)) || '/';
  const [re, fn] = routes.find(([r]) => r.test(path)) || [null, () => empty('Page introuvable.', 'Accueil', '#/')];
  const m = re ? path.match(re) : [];
  S = null; $('#app').innerHTML = fn(...m.slice(1)); header(); scrollTo(0, 0);
}
addEventListener('hashchange', route);

(async function start() {
  $('#app').innerHTML = '<p class="empty">Chargement de la boutique…</p>';
  try { await load(); route(); }
  catch (e) { console.error(e); $('#app').innerHTML = '<div class="empty"><h2>La boutique est momentanément indisponible</h2><p>Impossible de charger le catalogue.</p><button class="btn" onclick="location.reload()">Réessayer</button></div>'; }
})();
