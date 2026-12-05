import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sb } from '../../lib/supabase.js';
import { activateStoreTheme, listStoreThemes } from '../../lib/themes.js';

const PAGES = [
  ['home','Accueil'],['catalog','Catalogue'],['new','Nouveautés'],['deals','Bons plans'],
  ['product','Fiche produit'],['finder','Trouver ma paire'],['favorites','Favoris'],['compare','Comparateur'],
  ['cart','Panier'],['checkout','Commande'],['account','Compte'],['orders','Commandes'],
  ['gallery','Galerie'],['about','À propos'],['contact','Contact'],['faq','FAQ'],['shipping','Livraison'],['legal','Pages légales']
];
const TYPES = [
  ['announcement','Bandeau'],['hero','Bannière'],['image','Image'],['image_text','Image + texte'],
  ['rich_text','Texte éditorial'],['collection','Collection'],['product_grid','Grille produits'],
  ['video','Vidéo'],['gallery','Galerie'],['testimonials','Avis clients'],['faq','FAQ'],
  ['newsletter','Newsletter'],['custom_links','Liens'],['spacer','Espace']
];
const COLORS = [
  ['background','Fond'],['surface','Surface / cartes'],['text','Texte'],['muted','Texte secondaire'],
  ['accent','Couleur principale'],['border','Bordures'],['success','Succès'],['error','Erreur']
];
const PAGE_TO_ROUTE = {home:'home',catalog:'catalogue',new:'new',deals:'deals',product:'product',finder:'finder',favorites:'favs',compare:'compare',cart:'cart',checkout:'checkout',account:'acct',orders:'orders',gallery:'gal',about:'about',contact:'contact',faq:'faq',shipping:'shipping',legal:'legal'};
const uid = () => 'live_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
const blankBlock = type => ({id:uid(),type,active:true,title:TYPES.find(x=>x[0]===type)?.[1]||'Nouvelle section',text:'',image:'',buttonLabel:'Découvrir',buttonUrl:'catalogue',background:'',align:'left',limit:4});
const DEFAULT_COLORS = {background:'#fbfaf7',text:'#141414',muted:'#6d6a65',accent:'#3f5a4e',surface:'#f0ede7',border:'#e6e2da',success:'#2f7a4f',error:'#b23a3a'};
const clone = value => JSON.parse(JSON.stringify(value));

export default function LiveThemeEditor(){
  const frame=useRef(null);
  const [themes,setThemes]=useState([]);
  const [theme,setTheme]=useState(null);
  const [config,setConfig]=useState({});
  const [colors,setColors]=useState(DEFAULT_COLORS);
  const [pages,setPages]=useState({});
  const [page,setPage]=useState('home');
  const [selected,setSelected]=useState('');
  const [viewport,setViewport]=useState('desktop');
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [dirty,setDirty]=useState(false);

  const blocks=pages[page]?.blocks||[];
  const selectedBlock=blocks.find(b=>b.id===selected)||blocks[0]||null;
  const pageLabel=PAGES.find(x=>x[0]===page)?.[1]||page;

  const refresh=useCallback(async()=>{
    setLoading(true);setError('');
    try{
      const [themeRows,visualRow]=await Promise.all([
        listStoreThemes(),
        sb.from('storefront_visuals').select('config').eq('id','home').maybeSingle()
      ]);
      if(visualRow.error)throw visualRow.error;
      setThemes(themeRows||[]);
      const chosen=(themeRows||[]).find(t=>t.status==='active')||(themeRows||[]).find(t=>t.slug==='sweety-original')||(themeRows||[])[0]||null;
      setTheme(chosen);
      const cfg=visualRow.data?.config||{};
      setConfig(cfg);
      setPages(cfg.builder_pages||{});
      setColors({...DEFAULT_COLORS,...(chosen?.manifest?.settings?.colors||{})});
    }catch(e){setError(e.message||'Impossible de charger le thème.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{refresh();},[refresh]);

  const previewPayload=useMemo(()=>({
    type:'sweety-theme-preview',
    manifest:{...(theme?.manifest||{}),settings:{...(theme?.manifest?.settings||{}),colors}},
    builder_pages:pages
  }),[theme,pages,colors]);

  const sendPreview=useCallback(()=>{
    if(!frame.current?.contentWindow)return;
    frame.current.contentWindow.postMessage(previewPayload,window.location.origin);
  },[previewPayload]);
  useEffect(()=>{sendPreview();},[sendPreview]);
  useEffect(()=>{
    const onMessage=e=>{
      if(e.origin!==window.location.origin||e.source!==frame.current?.contentWindow)return;
      if(e.data?.type==='sweety-preview-ready')sendPreview();
    };
    window.addEventListener('message',onMessage);
    return()=>window.removeEventListener('message',onMessage);
  },[sendPreview]);

  function patchColors(key,value){setColors(c=>({...c,[key]:value}));setDirty(true);}
  function patchPage(patch){setPages(current=>({...current,[page]:{title:pageLabel,...(current[page]||{}),...patch}}));setDirty(true);}
  function patchBlock(patch){
    if(!selectedBlock)return;
    patchPage({blocks:blocks.map(b=>b.id===selectedBlock.id?{...b,...patch}:b)});
  }
  function addBlock(type){
    const block=blankBlock(type);
    patchPage({blocks:[...blocks,block]});
    setSelected(block.id);
  }
  function moveBlock(index,delta){
    const next=[...blocks],target=index+delta;
    if(target<0||target>=next.length)return;
    [next[index],next[target]]=[next[target],next[index]];
    patchPage({blocks:next});
  }
  function removeBlock(){
    if(!selectedBlock)return;
    patchPage({blocks:blocks.filter(b=>b.id!==selectedBlock.id)});
    setSelected('');
  }
  async function uploadImage(file){
    if(!file)return;
    if(!file.type.startsWith('image/'))return setError('Choisis un fichier image.');
    if(file.size>5*1024*1024)return setError('Image limitée à 5 Mo.');
    setSaving(true);setError('');
    try{
      const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
      const path='storefront/live-editor/'+crypto.randomUUID()+'.'+ext;
      const {error:upErr}=await sb.storage.from('media').upload(path,file,{contentType:file.type,cacheControl:'31536000',upsert:false});
      if(upErr)throw upErr;
      const url=sb.storage.from('media').getPublicUrl(path).data.publicUrl;
      patchBlock({image:url});
      setNotice('Image ajoutée. Enregistre pour publier.');
    }catch(e){setError(e.message||'Import image impossible.');}
    finally{setSaving(false);}
  }
  async function saveAndPublish(){
    if(!theme)return setError('Aucun thème installé. Installe d’abord le thème Sweety dans Thèmes.');
    setSaving(true);setError('');setNotice('');
    try{
      const nextManifest={...theme.manifest,settings:{...(theme.manifest?.settings||{}),colors}};
      const {error:themeError}=await sb.from('store_themes').update({manifest:nextManifest,updated_at:new Date().toISOString()}).eq('id',theme.id);
      if(themeError)throw themeError;
      const nextConfig={...config,builder_pages:pages};
      const {error:visualError}=await sb.from('storefront_visuals').upsert({id:'home',config:nextConfig,updated_at:new Date().toISOString()},{onConflict:'id'});
      if(visualError)throw visualError;
      if(theme.status!=='active')await activateStoreTheme(theme.id);
      setTheme({...theme,manifest:nextManifest,status:'active'});
      setConfig(nextConfig);setDirty(false);
      setNotice('Thème enregistré et publié. La boutique publique utilise maintenant ces réglages.');
      setThemes(await listStoreThemes());
    }catch(e){setError(e.message||'Publication impossible.');}
    finally{setSaving(false);}
  }

  if(loading)return <div className="live-editor-loading">Chargement de ton thème…</div>;

  return <section className="live-theme-editor">
    <style>{`
      .live-theme-editor{display:grid;gap:12px;color:var(--text,var(--fg,#171717))}
      .live-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:var(--card,#fff);border:1px solid var(--line,#e7e2da);border-radius:15px;padding:12px 16px}
      .live-brand{display:flex;align-items:center;gap:10px}.live-brand strong{font-size:17px}.live-brand small{display:block;color:var(--muted,#777);font-size:11px}
      .live-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.live-actions button,.live-select{min-height:38px}
      .live-workspace{display:grid;grid-template-columns:250px minmax(0,1fr) 290px;gap:12px;align-items:stretch;min-height:calc(100dvh - 220px)}
      .live-side{background:var(--card,#fff);border:1px solid var(--line,#e7e2da);border-radius:15px;padding:13px;min-width:0;overflow:auto;max-height:calc(100dvh - 210px)}
      .live-side h3{font-size:13px;margin:5px 0 12px}.live-side h4{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted,#777);margin:18px 0 8px}
      .live-page{display:block;width:100%;text-align:left;border:0;background:transparent;border-radius:9px;padding:9px 10px;color:inherit;font-size:13px;cursor:pointer}
      .live-page.active,.live-layer.active{background:#eae6df;color:#181818;font-weight:700}
      .live-layer{display:flex;align-items:center;gap:5px;width:100%;border:1px solid var(--line,#e7e2da);border-radius:9px;padding:8px;margin:5px 0;background:transparent;color:inherit;text-align:left;font-size:12px;cursor:pointer}
      .live-layer span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .live-stage{background:#d9d7d3;border-radius:15px;padding:12px;min-width:0;display:flex;flex-direction:column;gap:10px;overflow:hidden}
      .live-stagebar{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#333;font-size:12px}
      .live-framewrap{flex:1;min-height:650px;display:flex;justify-content:center;align-items:flex-start;overflow:auto;border-radius:9px;background:#fff}
      .live-frame{height:100%;min-height:650px;width:100%;border:0;background:white;box-shadow:0 5px 22px #0002;transition:width .2s}
      .live-frame.mobile{width:390px;max-width:100%;border-left:1px solid #bbb;border-right:1px solid #bbb}
      .live-field{display:grid;gap:6px;margin:12px 0;font-size:12px}.live-field input:not([type=color]),.live-field textarea,.live-field select{width:100%;min-width:0;border:1px solid var(--line,#ddd);border-radius:9px;padding:9px;background:transparent;color:inherit}
      .live-field input[type=color]{width:100%;height:36px;border:1px solid var(--line,#ddd);border-radius:9px;padding:3px;background:transparent}
      .live-help{font-size:11px;color:var(--muted,#777);line-height:1.5}.live-sep{border:0;border-top:1px solid var(--line,#e7e2da);margin:15px 0}
      .live-state{font-size:12px;color:var(--muted,#777)}.live-state.ok{color:#26734d}.live-error{background:#fff0ef;color:#a32e2e;border-radius:9px;padding:10px;font-size:12px}
      .live-empty{padding:12px;border:1px dashed var(--line,#ddd);border-radius:10px;color:var(--muted,#777);font-size:12px}
      .live-add{width:100%;border:1px dashed var(--line,#bbb);border-radius:9px;background:transparent;color:inherit;padding:9px;text-align:left;font-size:12px}
      .live-mobilebar{display:none}
      @media(max-width:1050px){.live-workspace{grid-template-columns:210px minmax(0,1fr)}.live-settings{grid-column:1/-1;max-height:none}.live-side{max-height:600px}}
      @media(max-width:700px){.live-workspace{grid-template-columns:1fr}.live-side{max-height:none}.live-stage{order:-1}.live-framewrap{min-height:520px}.live-frame{min-height:520px}.live-actions{width:100%}.live-actions .btn{flex:1}.live-stagebar{flex-wrap:wrap}}
    `}</style>
    <div className="live-top">
      <div className="live-brand"><span style={{fontSize:24}}>✳</span><div><strong>Éditeur de thème</strong><small>{theme?.name||'Aucun thème'} · {dirty?'Modifications non enregistrées':'Aperçu en direct'}</small></div></div>
      <div className="live-actions">
        <select className="live-select" value={page} onChange={e=>{setPage(e.target.value);setSelected('');frame.current?.contentWindow?.location.replace(`${import.meta.env.BASE_URL}storefront.html?preview=1&page=${PAGE_TO_ROUTE[e.target.value]||'home'}`);}}>{PAGES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
        <button className="btn btn--ghost sm" type="button" onClick={()=>setViewport(v=>v==='desktop'?'mobile':'desktop')}>{viewport==='desktop'?'▯ Aperçu mobile':'▣ Aperçu ordinateur'}</button>
        <button className="btn sm" type="button" onClick={saveAndPublish} disabled={saving||!theme}>{saving?'Publication…':'Enregistrer & publier'}</button>
      </div>
    </div>
    {error&&<div className="live-error">{error}</div>}
    {notice&&<div className="live-state ok">{notice}</div>}
    <div className="live-workspace">
      <aside className="live-side">
        <h3>Structure de la boutique</h3>
        <h4>Pages</h4>
        {PAGES.map(([id,label])=><button key={id} className={'live-page '+(page===id?'active':'')} onClick={()=>{setPage(id);setSelected('');frame.current?.contentWindow?.location.replace(`${import.meta.env.BASE_URL}storefront.html?preview=1&page=${PAGE_TO_ROUTE[id]||'home'}`);}}>{label}</button>)}
        <hr className="live-sep"/>
        <h4>Sections · {blocks.length}</h4>
        {blocks.map((b,i)=><div key={b.id} style={{display:'flex',gap:4,alignItems:'center'}}>
          <button className={'live-layer '+(selectedBlock?.id===b.id?'active':'')} onClick={()=>setSelected(b.id)}><span>{b.active===false?'◌':'▦'} {b.title||TYPES.find(t=>t[0]===b.type)?.[1]||b.type}</span></button>
          <button className="btn btn--ghost sm" title="Monter" onClick={()=>moveBlock(i,-1)}>↑</button>
          <button className="btn btn--ghost sm" title="Descendre" onClick={()=>moveBlock(i,1)}>↓</button>
        </div>)}
        <label className="live-field">Ajouter une section<select value="" onChange={e=>{if(e.target.value)addBlock(e.target.value);}}><option value="">Choisir un type…</option>{TYPES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
        <p className="live-help">Les sections sont ajoutées à la page sélectionnée et apparaissent immédiatement dans l’aperçu.</p>
      </aside>
      <main className="live-stage">
        <div className="live-stagebar"><b>Aperçu réel de la boutique</b><span>{viewport==='desktop'?'Ordinateur':'Mobile · 390 px'}</span></div>
        <div className="live-framewrap"><iframe ref={frame} className={'live-frame '+(viewport==='mobile'?'mobile':'')} title="Aperçu live Sweety" src={`${import.meta.env.BASE_URL}storefront.html?preview=1&page=${PAGE_TO_ROUTE[page]||'home'}`} onLoad={sendPreview}/></div>
      </main>
      <aside className="live-side live-settings">
        <h3>Personnalisation</h3>
        <h4>Palette du thème</h4>
        {COLORS.map(([key,label])=><label className="live-field" key={key}>{label}<input type="color" value={/^#[0-9a-f]{6}$/i.test(colors[key]||'')?colors[key]:'#ffffff'} onChange={e=>patchColors(key,e.target.value)}/></label>)}
        <hr className="live-sep"/>
        <h4>Réglages de la page · {pageLabel}</h4>
        <label className="live-field">Nom de la page<input value={pages[page]?.title||pageLabel} onChange={e=>patchPage({title:e.target.value})}/></label>
        {!selectedBlock?<div className="live-empty">Sélectionne une section à gauche ou ajoute-en une.</div>:<>
          <label className="live-field">Type<select value={selectedBlock.type} onChange={e=>patchBlock({type:e.target.value})}>{TYPES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
          <label className="live-field">Titre<input value={selectedBlock.title||''} onChange={e=>patchBlock({title:e.target.value})}/></label>
          <label className="live-field">Texte<textarea rows="4" value={selectedBlock.text||''} onChange={e=>patchBlock({text:e.target.value})}/></label>
          <label className="live-field">URL de l’image<input value={selectedBlock.image||''} placeholder="https://…" onChange={e=>patchBlock({image:e.target.value})}/></label>
          <label className="live-field">Importer une image<input type="file" accept="image/*" onChange={e=>{uploadImage(e.target.files?.[0]);e.target.value='';}} disabled={saving}/><span className="live-help">5 Mo maximum.</span></label>
          <label className="live-field">Texte du bouton<input value={selectedBlock.buttonLabel||''} onChange={e=>patchBlock({buttonLabel:e.target.value})}/></label>
          <label className="live-field">Lien du bouton<input value={selectedBlock.buttonUrl||''} onChange={e=>patchBlock({buttonUrl:e.target.value})}/></label>
          <label className="live-field">Catégorie produits<input value={selectedBlock.category||''} onChange={e=>patchBlock({category:e.target.value})}/></label>
          <label className="live-field">Nombre de produits<input type="number" min="1" max="24" value={selectedBlock.limit||4} onChange={e=>patchBlock({limit:Math.max(1,Math.min(24,Number(e.target.value)||4))})}/></label>
          <label className="live-field">Couleur de fond<input type="color" value={/^#[0-9a-f]{6}$/i.test(selectedBlock.background||'')?selectedBlock.background:'#ffffff'} onChange={e=>patchBlock({background:e.target.value})}/></label>
          <label className="live-field">Alignement<select value={selectedBlock.align||'left'} onChange={e=>patchBlock({align:e.target.value})}><option value="left">Gauche</option><option value="center">Centré</option><option value="right">Droite</option></select></label>
          <label className="live-field"><span><input type="checkbox" checked={selectedBlock.active!==false} onChange={e=>patchBlock({active:e.target.checked})}/> Section visible</span></label>
          <button className="btn btn--ghost sm" onClick={removeBlock}>Supprimer la section</button>
        </>}
        <hr className="live-sep"/>
        <p className="live-help">Les fonctions natives (produits, comptes, panier, commandes et paiement) restent intactes. Seuls les réglages visuels et les sections autorisées sont modifiés.</p>
      </aside>
    </div>
  </section>;
}
