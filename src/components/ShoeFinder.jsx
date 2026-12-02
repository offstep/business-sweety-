import { useMemo, useState } from 'react';
import '../styles/shoe-finder.css';

const imageOf = (p) => (p.product_images || []).slice().sort((a,b)=>(a.position||0)-(b.position||0))[0]?.url || '';
const money = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
const norm = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

const STYLES = [
  {id:'sport',label:'Sport',icon:'↗',words:['sport','running','training','football','basket','athlet','gym']},
  {id:'casual',label:'Casual',icon:'◒',words:['casual','daily','quotidien','ville','confort','everyday']},
  {id:'chic',label:'Chic',icon:'✦',words:['chic','elegant','habille','mocassin','loafer','classique','derby']},
  {id:'streetwear',label:'Streetwear',icon:'✳',words:['street','urban','chunky','jordan','air force','dunk','skate']},
  {id:'minimal',label:'Minimaliste',icon:'◇',words:['minimal','simple','sobre','blanc','noir','clean']}
];
const OCCASIONS = [
  {id:'daily',label:'Tous les jours',words:['daily','quotidien','casual','ville','confort']},
  {id:'work',label:'Travail / études',words:['ville','classique','sobre','confort','mocassin','derby']},
  {id:'sport',label:'Sport & activité',words:['sport','running','training','football','basket','athlet']},
  {id:'outing',label:'Sortie',words:['street','chic','dunk','jordan','mode','tendance']},
  {id:'event',label:'Occasion spéciale',words:['chic','elegant','habille','classique','loafer']}
];

function productText(p, category) {
  return norm([p.name,p.description,category].filter(Boolean).join(' '));
}
function scoreProduct(p, category, style, occasion) {
  const text = productText(p,category);
  const s = STYLES.find(x=>x.id===style);
  const o = OCCASIONS.find(x=>x.id===occasion);
  return (s && s.words.some(w=>text.includes(norm(w))) ? 2 : 0) +
    (o && o.words.some(w=>text.includes(norm(w))) ? 1 : 0) +
    (p.is_popular ? 0.25 : 0);
}
function optionType(p, needle) {
  return (p.option_types || []).find(t=>norm(t.name).includes(needle));
}
function sizeAvailability(p, sizeLabel, colorLabel) {
  if (!sizeLabel) return true;
  const sizeType = optionType(p,'pointure');
  const size = sizeType?.option_values?.find(v=>v.label===sizeLabel);
  if (!size || size.is_available === false) return false;
  const colorType = optionType(p,'couleur');
  if (!colorType) return size.is_available !== false;
  const colors = colorLabel
    ? (colorType.option_values || []).filter(v=>v.label===colorLabel)
    : (colorType.option_values || []);
  return colors.some(color => {
    const pair = (p.product_variant_size_availability || []).find(
      x=>x.color_value_id===color.id && x.size_value_id===size.id
    );
    return pair ? pair.is_available === true : size.is_available !== false;
  });
}
function colorMatches(p, colorLabel) {
  if (!colorLabel) return true;
  const colorType = optionType(p,'couleur');
  if (colorType) return (colorType.option_values || []).some(v=>v.label===colorLabel);
  return productText(p,'').includes(norm(colorLabel));
}
function allSizeLabels(products) {
  return [...new Set(products.flatMap(p=>(optionType(p,'pointure')?.option_values || []).map(v=>v.label)))].sort((a,b)=>Number(a)-Number(b));
}
function allColorValues(products) {
  const map = new Map();
  products.forEach(p=>(optionType(p,'couleur')?.option_values || []).forEach(v=>{
    if (!map.has(v.label)) map.set(v.label,{label:v.label,hex:v.color_hex || '#d9deea'});
  }));
  return [...map.values()].sort((a,b)=>a.label.localeCompare(b.label,'fr'));
}

export default function ShoeFinder({products=[],categories=[],loading=false,onOpenProduct,onQuickAdd,onPreorder}) {
  const [style,setStyle] = useState('');
  const [occasion,setOccasion] = useState('');
  const [color,setColor] = useState('');
  const [size,setSize] = useState('');
  const [showRequests,setShowRequests] = useState(false);
  const [showResults,setShowResults] = useState(false);

  const sizes = useMemo(()=>allSizeLabels(products),[products]);
  const colors = useMemo(()=>allColorValues(products),[products]);
  const categoryById = useMemo(()=>new Map(categories.map(c=>[c.id,c.name])),[categories]);
  const ranked = useMemo(()=>{
    const pool = products.filter(p=>colorMatches(p,color));
    return pool.map(p=>({
      product:p,
      available:sizeAvailability(p,size,color),
      score:scoreProduct(p,categoryById.get(p.category_id),style,occasion)
    })).sort((a,b)=>b.score-a.score || Number(b.product.is_popular)-Number(a.product.is_popular));
  },[products,color,size,style,occasion,categoryById]);
  const available = ranked.filter(x=>x.available);
  const requests = ranked.filter(x=>!x.available);
  const filtersCount = [style,occasion,color,size].filter(Boolean).length;
  const reset = ()=>{setStyle('');setOccasion('');setColor('');setSize('');setShowRequests(false);setShowResults(false)};
  const chosenSize = size || 'ta pointure';

  return <section className="sb-view sf-page">
    {!showResults ? <form className="sf-form-card" onSubmit={e=>{e.preventDefault();setShowRequests(false);setShowResults(true)}}>
      <div className="sf-form-heading"><span className="sf-eyebrow">SWEETY · CONSEIL PERSONNALISÉ</span><h1>Trouvons ta prochaine paire.</h1><p>Quelques choix suffisent pour découvrir les modèles qui correspondent à ton style et à ta pointure.</p></div>
      <section className="sf-filter-block">
        <div className="sf-filter-heading"><span>01</span><div><h3>Quel est ton style ?</h3><p>Choisis l'univers qui te ressemble.</p></div></div>
        <div className="sf-style-grid">{STYLES.map(item=><button type="button" key={item.id} className={'sf-style-card'+(style===item.id?' is-active':'')} aria-pressed={style===item.id} onClick={()=>setStyle(style===item.id?'':item.id)}><span className="sf-style-icon">{item.icon}</span><b>{item.label}</b><i>{style===item.id?'Sélectionné':'Choisir'}</i></button>)}</div>
      </section>
      <section className="sf-filter-block">
        <div className="sf-filter-heading"><span>02</span><div><h3>Pour quelle occasion ?</h3><p>On adapte les propositions à ton quotidien.</p></div></div>
        <div className="sf-occasion-list">{OCCASIONS.map(item=><button type="button" key={item.id} className={'sf-pill'+(occasion===item.id?' is-active':'')} aria-pressed={occasion===item.id} onClick={()=>setOccasion(occasion===item.id?'':item.id)}>{item.label}<span>{occasion===item.id?'✓':'＋'}</span></button>)}</div>
      </section>
      <section className="sf-filter-block">
        <div className="sf-filter-heading"><span>03</span><div><h3>Une couleur en tête ?</h3><p>Tu peux choisir une couleur ou toutes les découvrir.</p></div></div>
        <div className="sf-color-list"><button type="button" className={'sf-color-choice sf-color-all'+(!color?' is-active':'')} aria-pressed={!color} onClick={()=>setColor('')}><span>✦</span>Toutes</button>{colors.map(c=><button type="button" key={c.label} title={c.label} aria-label={'Couleur '+c.label} aria-pressed={color===c.label} className={'sf-color-choice'+(color===c.label?' is-active':'')} onClick={()=>setColor(color===c.label?'':c.label)}><i style={{background:c.hex}}/><span>{c.label}</span></button>)}</div>
      </section>
      <section className="sf-size-panel">
        <div className="sf-filter-heading"><span>04</span><div><h3>Quelle est ta pointure ?</h3><p>Nous vérifions les disponibilités selon la couleur et la taille.</p></div></div>
        <div className="sf-size-grid">{sizes.map(v=><button type="button" key={v} aria-pressed={size===v} className={size===v?'is-active':''} onClick={()=>setSize(size===v?'':v)}>{v}</button>)}</div>
        <div className="sf-size-note"><span>✓</span> Les disponibilités affichées tiennent compte des variantes renseignées par SWEETY.</div>
      </section>
      <div className="sf-form-actions"><button type="button" className="sf-reset" onClick={reset}>Réinitialiser</button><button type="submit" className="sf-form-submit">Découvrir ma sélection <b>→</b></button></div>
    </form> : <section className="sf-results-view">
      <div className="sf-results-back"><button type="button" onClick={()=>setShowResults(false)}>← Modifier mes préférences</button><span>TA SÉLECTION SWEETY</span></div>
      <div className="sf-results-head"><div><span className="sf-eyebrow">LA SÉLECTION POUR TOI</span><h2>{size?'Les modèles en '+size+'.':'Tes prochaines favorites.'}</h2><p>{filtersCount ? filtersCount+' préférence(s) prise(s) en compte' : 'Une sélection à explorer.'}</p></div><span className="sf-result-count">{loading?'…':available.length.toString().padStart(2,'0')}<small>MODÈLES</small></span></div>
      {loading?<div className="sf-loading"><span/><span/><span/></div>:<>
        {available.length>0?<div className="sf-product-grid">{available.map(({product:p})=><article className="sf-product-card" key={p.id}>
          <button type="button" className="sf-product-open" onClick={()=>onOpenProduct?.(p)} aria-label={"Voir "+p.name}><span className="sf-product-image">{imageOf(p)?<img src={imageOf(p)} alt={p.name} loading="lazy"/>:<i>Photo à venir</i>}<small>{size?'POINTURE '+size+' DISPONIBLE':'SÉLECTION SWEETY'}</small></span><span className="sf-product-meta"><b>{p.name}</b><small>{categoryById.get(p.category_id)||'Chaussures'}</small><strong>{money(p.price)}</strong></span></button>
          <button type="button" className="sf-quick-add" onClick={()=>onQuickAdd?.(p)} aria-label={"Ajouter "+p.name+" au panier"} title="Ajout rapide"><span aria-hidden="true">＋</span></button>
        </article>)}</div>:<div className="sf-empty"><span>⌕</span><h3>{size?'Aucune paire disponible en '+size+' pour ces critères.':'Aucun modèle ne correspond à ces préférences.'}</h3><p>Modifie tes choix ou consulte les modèles disponibles sur demande.</p></div>}
        {requests.length>0&&<div className="sf-request-area">
          <button type="button" className="sf-request-toggle" onClick={()=>setShowRequests(v=>!v)}><span><b>Un modèle précis te plaît ?</b><small>Découvre les modèles à demander en précommande.</small></span><strong>{showRequests?'−':'+'}</strong></button>
          {showRequests&&<div className="sf-product-grid sf-request-grid">{requests.map(({product:p})=><article className="sf-product-card sf-request-card" key={p.id}>
            <button type="button" className="sf-product-open" onClick={()=>onOpenProduct?.(p)} aria-label={"Voir "+p.name}><span className="sf-product-image">{imageOf(p)?<img src={imageOf(p)} alt={p.name} loading="lazy"/>:<i>Photo à venir</i>}<small>NON DISPONIBLE EN {chosenSize.toUpperCase()}</small></span><span className="sf-product-meta"><b>{p.name}</b><small>{categoryById.get(p.category_id)||'Chaussures'}</small><strong>{money(p.price)}</strong></span></div>
            <button type="button" className="sf-view-product" onClick={()=>onOpenProduct?.(p)}>Voir la fiche produit complète <span>↗</span></button>
            <button type="button" className="sf-preorder" onClick={()=>onPreorder?.(p,size,color)}>Demander une précommande <span>↗</span></button>
          </article>)}</div>}
        </div>}
      </>}
    </section>}
  </section>;
}
