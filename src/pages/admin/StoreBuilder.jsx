import { useEffect, useMemo, useState } from 'react';
import { sb } from '../../lib/supabase.js';

const PAGE_DEFS = [
  ['home', 'Accueil'], ['catalog', 'Catalogue'], ['product', 'Fiche produit'],
  ['cart', 'Panier'], ['checkout', 'Commande'], ['account', 'Compte client'],
  ['about', 'À propos'], ['contact', 'Contact'], ['faq', 'FAQ'],
  ['shipping', 'Livraison & retours'], ['legal', 'Pages légales']
];
const TYPES = [
  ['hero','Bannière principale'],['rich_text','Texte / éditorial'],['image','Image pleine largeur'],
  ['image_text','Image + texte'],['collection','Collection de produits'],['product_grid','Grille de produits'],
  ['video','Vidéo'],['gallery','Galerie photos'],['announcement','Bandeau d’annonce'],
  ['testimonials','Avis clients'],['faq','Questions fréquentes'],['newsletter','Inscription newsletter'],
  ['spacer','Espace'],['custom_links','Liens / catégories']
];
const uid = () => `block_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
const makeBlock = (type='image_text') => ({id:uid(),type,active:true,title:TYPES.find(x=>x[0]===type)?.[1]||'Nouvelle section',text:'',image:'',buttonLabel:'Découvrir',buttonUrl:'',background:'#f4f0eb',align:'left'});
const defaultPages = () => Object.fromEntries(PAGE_DEFS.map(([id])=>[id,{title:PAGE_DEFS.find(x=>x[0]===id)?.[1],blocks:id==='home'?[makeBlock('hero'),makeBlock('collection'),makeBlock('image_text')]:id==='catalog'?[makeBlock('rich_text'),makeBlock('product_grid')]:id==='product'?[makeBlock('image_text'),makeBlock('collection')]:[makeBlock('rich_text')]}]));

export default function StoreBuilder(){
 const [pages,setPages]=useState(defaultPages);
 const [page,setPage]=useState('home');
 const [selected,setSelected]=useState('');
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [preview,setPreview]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 const current=pages[page]||{title:'',blocks:[]};
 const block=current.blocks.find(b=>b.id===selected)||current.blocks[0];
 useEffect(()=>{let live=true;(async()=>{const {data,error}=await sb.from('storefront_visuals').select('config').eq('id','home').maybeSingle();if(!live)return;if(error)setError(error.message);else if(data?.config?.builder_pages)setPages({...defaultPages(),...data.config.builder_pages});setLoading(false);})();return()=>{live=false}},[]);
 const updatePage=(patch)=>setPages(p=>({...p,[page]:{...p[page],...patch}}));
 const updateBlock=(patch)=>updatePage({blocks:current.blocks.map(b=>b.id===block?.id?{...b,...patch}:b)});
 const addBlock=(type)=>{const b=makeBlock(type);updatePage({blocks:[...current.blocks,b]});setSelected(b.id)};
 const move=(i,d)=>{const a=[...current.blocks],j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];updatePage({blocks:a})};
 const remove=()=>{updatePage({blocks:current.blocks.filter(b=>b.id!==block?.id)});setSelected('')};
 async function save(){setSaving(true);setError('');setMessage('');const {data:old,error:readErr}=await sb.from('storefront_visuals').select('config').eq('id','home').maybeSingle();if(readErr){setError(readErr.message);setSaving(false);return;}const config={...(old?.config||{}),builder_pages:pages};const {error:writeErr}=await sb.from('storefront_visuals').upsert({id:'home',config,updated_at:new Date().toISOString()},{onConflict:'id'});if(writeErr)setError(writeErr.message);else setMessage('Configuration de l’éditeur enregistrée. La connexion du rendu public de chaque modèle de page est la prochaine étape.');setSaving(false)}
 const typeName=(type)=>TYPES.find(t=>t[0]===type)?.[1]||type;
 if(loading)return <p className="empty">Chargement de l’éditeur…</p>;
 return <section className="store-builder" style={{display:'grid',gap:16}}>
  <style>{`
  .sb-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.sb-layout{display:grid;grid-template-columns:190px minmax(0,1fr) 280px;gap:14px;align-items:start}.sb-panel{background:var(--card,#fff);border:1px solid var(--line,#e7e2da);border-radius:16px;padding:14px;min-width:0}.sb-page,.sb-block{width:100%;text-align:left;border:1px solid var(--line,#e7e2da);border-radius:10px;background:transparent;padding:10px;margin:4px 0;color:inherit;cursor:pointer}.sb-page.on,.sb-block.on{border-color:#24211f;background:#f6f2ed}.sb-block{display:flex;justify-content:space-between;gap:8px;align-items:center}.sb-stage{min-height:460px;background:#f4f2ef;border-radius:14px;padding:16px}.sb-stage-card{background:white;border-radius:12px;padding:18px;margin:10px 0;min-height:90px;box-shadow:0 3px 15px #00000008}.sb-stage-card img{width:100%;max-height:180px;object-fit:cover;border-radius:8px}.sb-field{display:grid;gap:5px;margin:12px 0;font-size:13px}.sb-field input,.sb-field textarea,.sb-field select{width:100%;border:1px solid var(--line,#ddd);border-radius:9px;padding:9px;background:transparent;color:inherit}.sb-actions{display:flex;gap:6px;flex-wrap:wrap}.sb-muted{font-size:12px;color:var(--muted,#777)}@media(max-width:900px){.sb-layout{grid-template-columns:1fr}.sb-pages{display:flex;overflow:auto;gap:6px}.sb-page{min-width:max-content;width:auto}}
  `}</style>
  <div className="sb-head"><div><span className="media-kicker">CONSTRUCTEUR DE BOUTIQUE</span><h1>Éditeur de boutique</h1><p className="muted">Construis les pages avec des sections, ajuste leur contenu et prépare leur publication.</p></div><div className="sb-actions"><button className="btn btn--ghost" onClick={()=>setPreview(v=>!v)}>{preview?'Retour à l’édition':'Aperçu'}</button><button className="btn" onClick={save} disabled={saving}>{saving?'Enregistrement…':'Enregistrer'}</button></div></div>
  {message&&<p className="msg msg--ok">{message}</p>}{error&&<p className="msg msg--err">{error}</p>}
  <div className="sb-layout">
   <aside className="sb-panel"><b>Pages</b><p className="sb-muted">Choisis la page à construire.</p><div className="sb-pages">{PAGE_DEFS.map(([id,label])=><button key={id} className={'sb-page '+(page===id?'on':'')} onClick={()=>{setPage(id);setSelected('')}}>{label}</button>)}</div><div style={{marginTop:16,borderTop:'1px solid var(--line,#ddd)',paddingTop:12}}><b>Structure</b><p className="sb-muted">Déplace les blocs avec les flèches.</p>{current.blocks.map((b,i)=><div key={b.id} className={'sb-block '+(selected===b.id?'on':'')}><button style={{border:0,background:'none',color:'inherit',textAlign:'left',flex:1}} onClick={()=>setSelected(b.id)}>{b.active===false?'◌ ':'▦ '}{b.title||typeName(b.type)}</button><span className="sb-actions"><button title="Monter" onClick={()=>move(i,-1)}>↑</button><button title="Descendre" onClick={()=>move(i,1)}>↓</button></span></div>)}</div></aside>
   <main className="sb-panel"><div className="sb-head"><div><b>{preview?'Aperçu de la page':current.title||'Page'}</b><div className="sb-muted">{current.blocks.length} section(s)</div></div>{!preview&&<select aria-label="Ajouter une section" defaultValue="" onChange={e=>{if(e.target.value)addBlock(e.target.value);e.target.value=''}}><option value="">+ Ajouter une section</option>{TYPES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>}</div>
    {preview?<div className="sb-stage"><h2 style={{textAlign:'center'}}>{current.title}</h2>{current.blocks.filter(b=>b.active!==false).map(b=><div className="sb-stage-card" key={b.id} style={{background:b.background||'#fff',textAlign:b.align||'left'}}>{b.image&&<img src={b.image} alt=""/>}<h2>{b.title}</h2><p>{b.text}</p>{b.buttonLabel&&<span className="btn btn--ghost sm">{b.buttonLabel}</span>}</div>)}</div>:<div className="sb-stage">{current.blocks.map(b=><div key={b.id} onClick={()=>setSelected(b.id)} className="sb-stage-card" style={{outline:selected===b.id?'2px solid #292522':'none',opacity:b.active===false?.45:1,cursor:'pointer',background:b.background||'#fff',textAlign:b.align||'left'}}>{b.image&&<img src={b.image} alt=""/>}<div className="sb-muted">{typeName(b.type)}</div><h3>{b.title||'Section sans titre'}</h3><p>{b.text||'Clique pour modifier cette section.'}</p>{b.buttonLabel&&<span className="sb-muted">{b.buttonLabel} →</span>}</div>)}{!current.blocks.length&&<p className="sb-muted">Page vide. Ajoute une section pour commencer.</p>}</div>}
   </main>
   <aside className="sb-panel"><b>Réglages</b>{!block?<p className="sb-muted">Sélectionne un bloc pour modifier son contenu.</p>:preview?<p className="sb-muted">Quitte l’aperçu pour modifier les réglages.</p>:<><label className="sb-field">Type<select value={block.type} onChange={e=>updateBlock({type:e.target.value})}>{TYPES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><label className="sb-field">Titre<input value={block.title||''} onChange={e=>updateBlock({title:e.target.value})}/></label><label className="sb-field">Texte<textarea rows="4" value={block.text||''} onChange={e=>updateBlock({text:e.target.value})}/></label><label className="sb-field">URL de l’image<input value={block.image||''} placeholder="https://…" onChange={e=>updateBlock({image:e.target.value})}/></label><label className="sb-field">Texte du bouton<input value={block.buttonLabel||''} onChange={e=>updateBlock({buttonLabel:e.target.value})}/></label><label className="sb-field">Lien du bouton<input value={block.buttonUrl||''} placeholder="/catalogue" onChange={e=>updateBlock({buttonUrl:e.target.value})}/></label><label className="sb-field">Couleur de fond<input type="color" value={block.background||'#f4f0eb'} onChange={e=>updateBlock({background:e.target.value})}/></label><label className="sb-field">Alignement<select value={block.align||'left'} onChange={e=>updateBlock({align:e.target.value})}><option value="left">Gauche</option><option value="center">Centré</option><option value="right">Droite</option></select></label><label className="sb-field"><span><input type="checkbox" checked={block.active!==false} onChange={e=>updateBlock({active:e.target.checked})}/> Section visible</span></label><div className="sb-actions"><button className="btn btn--ghost sm" onClick={remove}>Supprimer le bloc</button></div></>}
   </aside>
  </div>
  <p className="sb-muted">Cette première version enregistre la structure et les réglages dans la configuration existante de Sweety. Les pages déjà gérées par le moteur actuel ne sont pas remplacées ; le branchement du rendu public et les réglages spécifiques de chaque type de section restent à finaliser.</p>
 </section>
}
