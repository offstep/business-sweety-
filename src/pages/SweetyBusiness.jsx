import { useEffect, useMemo, useState, useId, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { sb } from '../lib/supabase.js';
import ShoeFinder from '../components/ShoeFinder.jsx';
import HomeSection from '../components/HomeSections.jsx';

const money = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const imageOf = (p) => (p.product_images || []).slice().sort((a,b)=>(a.position||0)-(b.position||0))[0]?.url || '';
const cartImageOf = (p, options={}) => {
  const colorType=(p.option_types||[]).find(t=>t.name.toLowerCase().includes('couleur')||t.kind==='color');
  const color=colorType?.option_values?.find(v=>v.label===options[colorType.name]);
  return (p.product_images||[]).find(im=>im.id===color?.image_id)?.url || imageOf(p);
};

const TABS = [
  ['home','Accueil','home'], ['cat','Catalogue','cat'], ['photos','Trouver ma paire','search'],
  ['fav','Favoris','fav'], ['orders','Commandes','orders'], ['acc','Compte','acc']
];
const MENU_LINKS = [['home','Accueil'],['new','Nouveautés'],['deals','Bons plans'],['cat','Catalogue'],['photos','Trouver ma paire'],['fav','Favoris'],['orders','Mes commandes'],['acc','Mon compte'],['cart','Mon panier']];


const ICONS = {
home:['#8DBBFF','#2457E6','M4 11l8-7.5 8 7.5v9.5h-5.5v-6h-5v6H4z'],
cat:['#C7B0FF','#5B3FE0','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
photos:['#FFC09A','#E8542B','M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z'],
orders:['#7BEBB8','#0F9D63','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6v1.6H9zM9 12h6v1.6H9z'],
acc:['#8CE6FF','#1A8FD6','M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6z'],
fav:['#FFB7C9','#D92E62','M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.7 4.7 0 0112 6.4a4.7 4.7 0 018.8 2.3z'],
bell:['#FFE680','#F0A000','M12 3a6 6 0 016 6v4l2 3H4l2-3V9a6 6 0 016-6zM9.5 19a2.5 2.5 0 005 0z'],
search:['#B9C6E8','#6F7FB0','M10.5 3a7.5 7.5 0 015.9 12.1l4.1 4.1-1.9 1.9-4.1-4.1A7.5 7.5 0 1110.5 3zm0 3a4.5 4.5 0 100 9 4.5 4.5 0 000-9z'],
bag:['#FFFFFF','#B8C0D8','M6 9h12l1 12H5zM9.2 9V7a2.8 2.8 0 015.6 0v2h-1.7V7a1.1 1.1 0 00-2.2 0v2z']
};
function Icon3D({name}) {
const uid=useId().replace(/:/g,'');
const [light,dark,path]=ICONS[name]||ICONS.home;
return <svg className="sb-3d-icon" viewBox="0 0 24 24" aria-hidden="true">
<defs><linearGradient id={uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={light}/><stop offset="1" stopColor={dark}/></linearGradient></defs>
<path d={path} fillRule="evenodd" transform="translate(0 1.3)" fill="#000" opacity=".3"/>
<path d={path} fillRule="evenodd" fill={"url(#"+uid+")"} stroke={dark} strokeWidth=".5" strokeLinejoin="round"/>
<path d={path} fillRule="evenodd" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth=".6" transform="translate(-.3 -.35)"/>
</svg>;
}
const SneakerArt=()=><svg className="sb-sneaker-art" viewBox="0 0 120 60" aria-hidden="true"><path d="M4 44c0-8 5-10 11-11l14-17c2-3 6-3 8-1l6 7 20 6c9 3 15 8 15 17v4H4z" fill="#fff"/><rect x="4" y="46" width="112" height="7" rx="3.5" fill="#fff" opacity=".55"/></svg>;

export default function SweetyBusiness({ initialTab }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [tab,setTab] = useState(initialTab || (location.pathname.includes('catalogue') ? 'cat' : 'home'));
  useEffect(()=>{const routeTabs={'/':'home','/finder':'photos','/catalogue':'cat','/favoris':'fav','/commandes':'orders'};if(routeTabs[location.pathname])setTab(routeTabs[location.pathname]);},[location.pathname]);
  const [products,setProducts] = useState([]);
  const [categories,setCategories] = useState([]);
  const [homeSections,setHomeSections] = useState([]);
  const [ads,setAds] = useState([]);
  const [notifications,setNotifications] = useState([]);
  const [settings,setSettings] = useState({shop_name:'Sweety Business',whatsapp_number:''});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [cart,setCart] = useState(()=>read('sweety_biz_cart',{}));
  const [favorites,setFavorites] = useState(()=>read('sweety_biz_favorites',[]));
  const [promotions,setPromotions] = useState([]);
  const [orders,setOrders] = useState(()=>read('sweety_biz_orders',[]));
  const [account,setAccount] = useState(()=>read('sweety_biz_account',{name:'',phone:'',city:''}));
  const [search,setSearch] = useState('');
  const [filter,setFilter] = useState('Tout');
  const [selected,setSelected] = useState(null);
  const [selectedGalleryImageId,setSelectedGalleryImageId] = useState(null);
  const selectedGalleryTrackRef = useRef(null);
  const productReturnPath = useRef('/catalogue');
  const [selectedOptions,setSelectedOptions] = useState({});
  const [unavailableChoice,setUnavailableChoice] = useState(null);
  const [selectedSupplements,setSelectedSupplements] = useState({});
  const [qty,setQty] = useState(1);
  const [sheet,setSheet] = useState('');
  const [menuOpen,setMenuOpen] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [form,setForm] = useState(()=>read('sweety_biz_account',{name:'',phone:'',city:''}));
  const [zoneId,setZoneId] = useState('');
  const [zones,setZones] = useState([]);
  const [fulfillment,setFulfillment] = useState('delivery');
  const [orderWhatsappUrl,setOrderWhatsappUrl] = useState('');
  const [countdown,setCountdown] = useState([0,0,0,0]);

  useEffect(()=>{
    let alive=true;
    (async()=>{
      setLoading(true);
      const [pr,ca,ad,no,st,zo,pm,hs] = await Promise.all([
        sb.from('products').select('id,name,slug,description,price,category_id,is_popular,created_at,product_images(id,url,position),option_types(id,name,kind,option_values(id,label,color_hex,image_id,is_available)),product_variant_size_availability(color_value_id,size_value_id,is_available),supplements(id,name,description,price,image_url,is_required,is_active,supplement_option_types(id,name,values,value_images))').eq('is_active',true).order('created_at',{ascending:false}),
        sb.from('categories').select('id,name,slug,image_url').eq('is_active',true).order('position').order('name'),
        sb.from('ads').select('id,business_name,title,description,image_url,cta_label,link_url,format,placement,starts_at,ends_at').eq('is_active',true),
        sb.from('notifications').select('id,title,body,link_url,kind,created_at').eq('is_active',true).order('created_at',{ascending:false}).limit(20),
        sb.from('settings').select('shop_name,whatsapp_number,delivery_estimate,pickup_address,address').eq('id',1).maybeSingle(),
        sb.from('delivery_zones').select('id,name,fee,is_pickup').eq('is_active',true).order('name'),
        sb.from('promotions').select('id,name,type,threshold_kind,threshold,discount_percent,gift_product_id,applies_to_all,starts_at,ends_at,promotion_products(product_id),gift:products!promotions_gift_product_id_fkey(id,name,price,product_images(url,position))').eq('is_active',true),
        sb.from('home_sections').select('id,type,title,config,position,is_visible').eq('is_visible',true).order('position')
      ]);
      if(!alive)return;
      if(pr.error) setError(pr.error.message);
      setProducts(pr.data||[]); setCategories(ca.data||[]); setHomeSections(hs.data||[]);
      const now=Date.now();
      setAds((ad.data||[]).filter(x=>(!x.starts_at||new Date(x.starts_at).getTime()<=now)&&(!x.ends_at||new Date(x.ends_at).getTime()>=now)));
      setNotifications(no.data||[]);
      if(st.data)setSettings(st.data);
      setZones(zo.data||[]);
      setPromotions((pm.data||[]).filter(x=>(!x.starts_at||new Date(x.starts_at).getTime()<=now)&&(!x.ends_at||new Date(x.ends_at).getTime()>=now)));
      setLoading(false);
    })().catch(e=>{if(alive){setError(e.message||'Erreur de chargement');setLoading(false)}});
    return()=>{alive=false};
  },[]);

  useEffect(()=>{write('sweety_biz_cart',cart)},[cart]);
  useEffect(()=>{write('sweety_biz_favorites',favorites)},[favorites]);
  useEffect(()=>{write('sweety_biz_orders',orders)},[orders]);
  useEffect(()=>{write('sweety_biz_account',account)},[account]);
  useEffect(()=>{const end=new Date('2026-12-17T18:00:00+01:00').getTime();const tick=()=>{let s=Math.max(0,Math.floor((end-Date.now())/1000));setCountdown([Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60])};tick();const id=setInterval(tick,1000);return()=>clearInterval(id)},[]);

  const cartItems=useMemo(()=>Object.entries(cart).map(([key,value])=>{const legacy=typeof value==='number';const productId=legacy?key:value.productId;return {key,product:products.find(p=>p.id===productId),qty:legacy?value:value.qty,options:legacy?{}:(value.options||{}),supplements:legacy?[]:(value.supplements||[])}}).filter(x=>x.product),[cart,products]);
  const cartCount=cartItems.reduce((n,x)=>n+x.qty,0);
  const toggleFavorite=(p)=>setFavorites(current=>current.includes(p.id)?current.filter(id=>id!==p.id):[...current,p.id]);
  const isFavorite=(p)=>favorites.includes(p.id);
  const total=cartItems.reduce((n,x)=>n+(Number(x.product.price||0)+x.supplements.reduce((a,s)=>a+Number(s.price||0),0))*x.qty,0);
  const promotionChecks=promotions.map(p=>{const eligible=cartItems.filter(x=>p.applies_to_all||(p.promotion_products||[]).some(y=>y.product_id===x.product.id));const amount=eligible.reduce((n,x)=>n+(Number(x.product.price||0)+x.supplements.reduce((a,s)=>a+Number(s.price||0),0))*x.qty,0);const quantity=eligible.reduce((n,x)=>n+x.qty,0);const threshold=Math.max(0,Number(p.threshold)||0);const current=p.threshold_kind==='quantity'?quantity:amount;const achieved=threshold>0&&current>=threshold;const discount=p.type==='quantity_discount'||p.type==='amount_discount'?Math.round(amount*(Number(p.discount_percent)||0)/100):0;return {...p,current,amount,quantity,threshold,remaining:Math.max(0,threshold-current),progress:threshold>0?Math.min(100,current/threshold*100):0,eligible:eligible.length>0,achieved,discount};});
  const promoProgress=promotionChecks.filter(p=>p.eligible).sort((a,b)=>a.remaining-b.remaining);
  const appliedPromotion=promotionChecks.filter(p=>p.eligible&&p.achieved&&p.discount>0).sort((a,b)=>b.discount-a.discount)[0];
  const promoDiscount=Math.min(total,appliedPromotion?.discount||0);
  const discountedTotal=Math.max(0,total-promoDiscount);
  const freeShippingUnlocked=promotionChecks.some(p=>p.eligible&&p.achieved&&p.type==='free_shipping');
  const normalizedSearch=search.trim().toLocaleLowerCase('fr');
  const liveProducts=products.filter(p=>{
    const category=categories.find(c=>c.id===p.category_id)?.name||'';
    const matchesCategory=filter==='Tout'||category===filter;
    const haystack=[p.name,p.description,category].filter(Boolean).join(' ').toLocaleLowerCase('fr');
    return matchesCategory&&(!normalizedSearch||haystack.includes(normalizedSearch));
  });
  const liveAds=ads.filter(a=>['accueil','home','homepage'].includes((a.placement||'').toLowerCase())||a.format==='hero_banner'||a.format==='small_panel');
  const add=(p,n=1,options={},supplements=[])=>{const stableOptions=Object.fromEntries(Object.entries(options).sort(([a],[b])=>a.localeCompare(b)));const stableSupplements=supplements.slice().sort((a,b)=>a.id.localeCompare(b.id));const key=p.id+'::'+JSON.stringify(stableOptions)+'::'+JSON.stringify(stableSupplements);setCart(c=>({...c,[key]:{productId:p.id,qty:Math.min(99,((c[key]?.qty)||0)+n),options,supplements:stableSupplements}}));setSelected(null);setSelectedOptions({});setSelectedSupplements({});setSheet('');if(location.pathname.startsWith('/produits/'))navigate(productReturnPath.current||'/catalogue');setMessage('Article ajouté au panier.')};
  const changeQty=(key,n)=>setCart(c=>{const next={...c};if(n<1)delete next[key];else next[key]={...(typeof next[key]==='number'?{productId:key,options:{}}:next[key]),qty:Math.min(99,Math.floor(n))};return next});
  const whatsappUrl=(text)=>{const number=String(settings.whatsapp_number||'').replace(/\D/g,'');return number?'https://wa.me/'+number+'?text='+encodeURIComponent(text):'';};
  const wa=(text)=>{const url=whatsappUrl(text);if(!url){setMessage('Le numéro WhatsApp de la boutique doit être configuré dans les réglages.');return;}window.open(url,'_blank','noopener');};
  const orderMessage=(ref,customer,deliveryTime,confirmedTotal)=>['Bonjour Sweety Business, je souhaite confirmer ma commande.', 'Référence : '+ref, ...cartItems.map(x=>{const options=Object.entries(x.options||{}).map(([k,v])=>k+' : '+v).join(', ');const supplements=(x.supplements||[]).map(s=>s.name+(Object.values(s.options||{}).length?' ('+Object.values(s.options).join(', ')+')':'')).join(', ');return x.product.name+' × '+x.qty+(options?' — '+options:'')+(supplements?' — '+supplements:'');}), 'Total confirmé : '+money(confirmedTotal), 'Réception : '+(fulfillment==='pickup'?'Retrait sur place':'Livraison'), 'Nom : '+customer.name, 'Téléphone : '+customer.phone, 'Ville : '+customer.city, ...(fulfillment==='delivery'?['Quartier : '+customer.district]:[]), ...(deliveryTime?['Heure souhaitée : '+deliveryTime]:[])].join('\n');

  async function submitOrder(e){
    e.preventDefault();
    if(!cartItems.length)return;
    const f=new FormData(e.currentTarget);
    const deliveryTime=fulfillment==='delivery'?String(f.get('delivery_time')||'').trim():'';
    const pickupAddress=String(settings.pickup_address||settings.address||'').trim();
    const customer={name:String(f.get('name')||'').trim(),phone:String(f.get('phone')||'').replace(/\D/g,''),city:String(f.get('city')||'').trim(),district:fulfillment==='pickup'?'Retrait sur place':String(f.get('district')||'').trim(),address:[fulfillment==='pickup'?'Mode de réception : Retrait sur place'+(pickupAddress?' · Adresse : '+pickupAddress:' · Adresse communiquée après confirmation'):'Mode de réception : Livraison',fulfillment==='delivery'?String(f.get('address')||'').trim():'',deliveryTime?'Heure de livraison souhaitée : '+deliveryTime:''].filter(Boolean).join(' · ')};
    if(customer.phone.length<8||customer.phone.length>15){setMessage('Vérifie le numéro de téléphone.');return}
    if(!customer.name||customer.name.length<2||!customer.city){setMessage('Vérifie ton nom et ta ville.');return}
    if(fulfillment==='delivery'&&!customer.district){setMessage('Indique ton quartier pour la livraison.');return}
    if(!zoneId){setMessage(fulfillment==='pickup'?'Le retrait sur place doit être configuré dans les réglages.':'Choisis une zone de livraison.');return}
    setBusy(true);setMessage('');setOrderWhatsappUrl('');
    const payload={customer,zone_id:zoneId,code:'',items:cartItems.map(x=>({product_id:x.product.id,qty:x.qty,options:x.options||{},supplements:(x.supplements||[]).map(s=>({id:s.id,options:s.options||{}}))}))};
    try{
      const {data,error}=await sb.rpc('create_order',{p:payload});
      if(error)throw error;
      const ref=data?.order_number||'Commande enregistrée';
      const confirmedTotal=data?.total??total;
      setOrderWhatsappUrl(whatsappUrl(orderMessage(ref,customer,deliveryTime,confirmedTotal)));
      setAccount({name:customer.name,phone:customer.phone,city:customer.city});
      setOrders(o=>[{ref,date:new Date().toLocaleDateString('fr-FR'),total:confirmedTotal,status:'Envoyée'},...o]);
      setCart({});setSheet('');setTab('orders');
      setMessage('Commande enregistrée : '+ref+' · Total confirmé : '+money(confirmedTotal));
    }catch(err){setMessage(err.message||'Impossible d’enregistrer la commande. Réessaie.')}
    finally{setBusy(false)}
  }

  const requestPreorder=(p,size,color)=>wa(['Bonjour SWEETY Business, je souhaite demander une précommande.','Modèle : '+p.name,'Pointure souhaitée : '+(size||'à confirmer'),...(color?['Couleur souhaitée : '+color]:[]),'Pouvez-vous vérifier si cette paire peut être commandée ?'].join(String.fromCharCode(10)));
  const openProduct=(p)=>{if(!location.pathname.startsWith('/produits/'))productReturnPath.current=location.pathname||'/catalogue';setSelected(p);setSelectedGalleryImageId(null);setSelectedOptions({});setUnavailableChoice(null);setSelectedSupplements({});setQty(1);setMessage('');if(p.slug)navigate('/produits/'+encodeURIComponent(p.slug));};
  const closeProduct=()=>{setSelected(null);if(location.pathname.startsWith('/produits/'))navigate(productReturnPath.current||'/catalogue')};
  useEffect(()=>{if(!location.pathname.startsWith('/produits/'))return;const slug=decodeURIComponent(location.pathname.split('/').filter(Boolean).pop()||'');const product=products.find(p=>p.slug===slug);if(product&&selected?.id!==product.id){setSelected(product);setSelectedGalleryImageId(null);setSelectedOptions({});setUnavailableChoice(null);setSelectedSupplements({});setQty(1);}},[location.pathname,products]);
  const productOptionTypes=(p)=>p?.option_types||[];
  const orderedOptionTypes=productOptionTypes(selected).slice().sort((a,b)=>{
    const rank=t=>t.name.toLowerCase().includes('couleur')||t.kind==='color'?0:t.name.toLowerCase().includes('pointure')?1:2;
    return rank(a)-rank(b);
  });
  const canAddSelected=!!selected&&!unavailableChoice&&productOptionTypes(selected).every(t=>!(t.option_values||[]).length||Boolean(selectedOptions[t.name]))&&(selected?.supplements||[]).filter(s=>s.is_active).every(s=>!selectedSupplements[s.id]||(s.supplement_option_types||[]).every(o=>Boolean(selectedSupplements[s.id]?.options?.[o.name])));
  const categoryName=(p)=>categories.find(c=>c.id===p.category_id)?.name||'SWEETY';
  const deliveryZones=zones.filter(z=>!z.is_pickup);
  const pickupZone=zones.find(z=>z.is_pickup);
  const selectedZone=zones.find(z=>z.id===zoneId);
  const pickupAddress=String(settings.pickup_address||settings.address||'').trim();
  const deliveryEstimate=String(settings.delivery_estimate||'Délai confirmé après validation de la commande');
  const selectedGallery=(selected?.product_images||[]).slice().sort((a,b)=>(a.position||0)-(b.position||0));
  const selectedColorType=productOptionTypes(selected).find(t=>t.name.toLowerCase().includes('couleur'));
  const selectedColorValue=selectedColorType?.option_values?.find(v=>v.label===selectedOptions[selectedColorType.name]);
  const colorImageId=selectedColorValue?.image_id;
  const displayedImage=selectedGallery.find(im=>im.id===(selectedGalleryImageId||colorImageId))||selectedGallery[0];
  useEffect(()=>{const node=selectedGalleryTrackRef.current;if(!node||!selectedGallery.length)return;const index=Math.max(0,selectedGallery.findIndex(im=>im.id===(selectedGalleryImageId||colorImageId)));node.scrollTo({left:index*node.clientWidth,behavior:'smooth'});},[selectedGalleryImageId,colorImageId,selected?.id,selectedGallery.length]);
  const syncGalleryFromSwipe=()=>{const node=selectedGalleryTrackRef.current;if(!node||!selectedGallery.length)return;const index=Math.round(node.scrollLeft/Math.max(1,node.clientWidth));const image=selectedGallery[index];if(image&&image.id!==selectedGalleryImageId)setSelectedGalleryImageId(image.id);};
  const similarProducts=(p)=>{if(!p)return[];const name=p.name.toLocaleLowerCase('fr');const exact=name.includes('campus')?'adidas samba':name.includes('samba')?'adidas campus':null;const brand=(name.match(/^(nike|adidas|asics|puma|new balance)/)||[])[0];const pool=products.filter(x=>x.id!==p.id);const exactMatch=exact&&pool.find(x=>x.name.toLocaleLowerCase('fr').includes(exact));const sameBrand=brand?pool.filter(x=>x.name.toLocaleLowerCase('fr').startsWith(brand)):[];const sameCategory=pool.filter(x=>x.category_id===p.category_id);return [...new Map([...(exactMatch?[exactMatch]:[]),...sameBrand,...sameCategory].map(x=>[x.id,x])).values()].slice(0,4);};
  const quickAdd=(p)=>{const hasVariants=(p.option_types||[]).some(t=>(t.option_values||[]).length>0);if(hasVariants){openProduct(p);setMessage('Choisis la couleur et la pointure pour ajouter ce modèle.');return;}add(p,1,{},[])};
  const productCard=(p)=><article className="sb-card" key={p.id}><button type="button" className={'sb-card-favorite'+(isFavorite(p)?' is-active':'')} onClick={()=>toggleFavorite(p)} aria-label={isFavorite(p)?'Retirer des favoris':'Ajouter aux favoris'} aria-pressed={isFavorite(p)}>♡</button><button type="button" className="sb-card-open" onClick={()=>openProduct(p)} aria-label={"Voir "+p.name}><span className={"sb-art"+(imageOf(p)?" has-image":"")}><img src={imageOf(p)||undefined} alt={imageOf(p)?p.name:""} loading="lazy" onError={e=>{e.currentTarget.style.display="none";e.currentTarget.parentElement.classList.remove("has-image")}}/><span className="sb-image-fallback">Photo à ajouter</span></span><strong>{p.name}</strong><small>{categoryName(p)}</small><b>{money(p.price)}</b></button><button type="button" className="sb-card-quickadd" onClick={()=>quickAdd(p)} aria-label={(p.option_types||[]).some(t=>(t.option_values||[]).length>0)?'Choisir les options de '+p.name:'Ajouter '+p.name+' au panier'} title="Ajout rapide"><span aria-hidden="true">＋</span></button></article>;

  return <div className="sb-app">
    <div className="sb-aur" aria-hidden="true"><i/><i/></div>
    <header className="sb-top"><button className="sb-icon sb-menu-trigger" onClick={()=>setMenuOpen(true)} aria-label="Ouvrir le menu"><span aria-hidden="true">☰</span></button><button className="sb-icon" onClick={()=>setSheet('notifications')} aria-label="Notifications"><Icon3D name="bell"/>{notifications.length>0&&<b>{notifications.length}</b>}</button><span className="sb-brand">Sweety<i>.Biz</i></span><div className="sb-actions"><button className="sb-icon" onClick={()=>{setTab('cat');setTimeout(()=>document.getElementById('sb-search')?.focus(),0)}} aria-label="Rechercher"><Icon3D name="search"/></button><button className="sb-icon" onClick={()=>setSheet('cart')} aria-label="Panier"><Icon3D name="bag"/><b>{cartCount}</b></button></div></header>
    <main className="sb-main">
      {tab==='home'&&<section className="sb-view sb-home sb-original-home">
        <div className="sw-home-masthead">
          <div className="sw-home-masthead-copy"><span className="sw-home-overline">SWEETY BUSINESS · CURATED STYLE</span><h1>La paire qui<br/><em>change tout.</em></h1><p>Des modèles choisis avec soin. Trouve ton prochain coup de cœur et compose ton style, à ta façon.</p><div className="sw-home-masthead-actions"><button type="button" onClick={()=>{setTab('cat');navigate('/catalogue')}}>Explorer la collection <span>↗</span></button><button type="button" className="sw-home-quiet-link" onClick={()=>{setTab('photos');navigate('/finder')}}>Trouver ma paire</button></div></div>
          <div className="sw-home-masthead-art" aria-hidden="true"><span className="sw-home-orbit sw-home-orbit-one"/><span className="sw-home-orbit sw-home-orbit-two"/><div className="sw-home-art-card"><b>S</b><small>THE SWEETY EDIT</small></div><span className="sw-home-art-star">✳</span></div>
          <div className="sw-home-masthead-index"><span>01 / 03</span><span>STYLE · CONFIDENCE · YOU</span></div>
        </div>
        <div className="sw-home-trust"><span><b>01</b> Sélection tendance</span><span><b>02</b> Conseils pointure</span><span><b>03</b> Commande simple</span></div>
        <div className="sw-home-sections">{loading?<p className="sb-empty">Chargement de la boutique…</p>:homeSections.map(section=><HomeSection key={section.id} x={section} s={settings} products={products} onQuickAdd={quickAdd} onOpenProduct={openProduct}/>)}</div>{error&&<p className="sb-error">{error}</p>}</section>}
            {tab==='new'&&<section className="sb-view"><h2>Les nouveautés</h2><p className="sb-muted">Les derniers modèles ajoutés à la sélection SWEETY.</p><div className="sb-grid">{products.slice().sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)).slice(0,12).map(productCard)}</div></section>}
      {tab==='deals'&&<section className="sb-view"><h2>Les bons plans</h2><p className="sb-muted">Les offres et avantages du moment.</p>{promotionChecks.length?<div className="sb-promo-grid">{promotionChecks.map(p=><article className="sb-promo-card" key={p.id}><span>OFFRE SWEETY</span><strong>{p.name}</strong><small>{p.type==='free_shipping'?'Avantage livraison':p.type==='gift'?'Offre cadeau':p.discount_percent?`${p.discount_percent}% de remise`:'Offre spéciale'}</small><p>{p.threshold>0?(p.threshold_kind==='quantity'?`À partir de ${p.threshold} article(s)`:`À partir de ${money(p.threshold)}`):'Voir conditions en boutique'}</p></article>)}</div>:<p className="sb-empty">Aucun bon plan actif pour le moment. Reviens bientôt !</p>}</section>}
      {tab==='cat'&&<section className="sb-view"><h2>Catalogue</h2><input id="sb-search" className="sb-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Chercher un modèle ou une marque"/><div className="sb-chips"><button className={"sb-chip"+(filter==='Tout'?" is-active":"")} onClick={()=>setFilter('Tout')}>Tout</button>{categories.map(c=><button key={c.id} className={"sb-chip"+(filter===c.name?" is-active":"")} onClick={()=>setFilter(c.name)}>{c.name}</button>)}</div><div className="sb-grid">{liveProducts.map(productCard)}</div>{!loading&&!liveProducts.length&&<p className="sb-empty">Aucun produit trouvé.</p>}</section>}
      {tab==='fav'&&<section className="sb-view"><h2>Mes favoris ♡</h2><p className="sb-muted">Retrouve ici les modèles que tu souhaites garder de côté.</p><div className="sb-grid">{products.filter(p=>favorites.includes(p.id)).map(productCard)}</div>{!products.some(p=>favorites.includes(p.id))&&<p className="sb-empty">Aucun favori pour le moment. Appuie sur le cœur d’un modèle pour le sauvegarder.</p>}</section>}
      {tab==='photos'&&<ShoeFinder products={products} categories={categories} loading={loading} onOpenProduct={openProduct} onQuickAdd={quickAdd} onPreorder={requestPreorder}/> }
      {tab==='orders'&&<section className="sb-view"><h2>Commandes</h2>{orders.length?orders.map((o,i)=><div className="sb-line" key={i}><span><b>Commande {o.ref}</b><small>{o.date} · {o.status}</small></span><strong>{money(o.total)}</strong></div>):<p className="sb-empty">Aucune commande pour le moment. Choisis un produit dans le catalogue.</p>}</section>}
      {tab==='acc'&&<section className="sb-view"><h2>Compte</h2><p className="sb-muted">Connecte-toi pour retrouver ton espace client, ou enregistre tes coordonnées pour accélérer tes prochaines commandes.</p><Link className="sb-btn sb-primary sb-account-login" to="/compte">Connexion / créer un compte</Link><form className="sb-form" onSubmit={e=>{e.preventDefault();setAccount(form);setMessage('Informations enregistrées.')}}><label>Nom<input value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Téléphone<input type="tel" value={form.phone||''} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Ville<input value={form.city||''} onChange={e=>setForm({...form,city:e.target.value})}/></label><button className="sb-btn sb-primary" type="submit">Enregistrer</button></form></section>}
    </main>
    <nav className="sb-tabs">{TABS.map(([k,label,icon])=><button key={k} aria-selected={tab===k} onClick={()=>{setTab(k);setMessage('');if(k==='photos')navigate('/finder')}}><Icon3D name={icon}/>{label}</button>)}</nav>
    {menuOpen&&<div className="sb-menu-layer"><button className="sb-menu-backdrop" aria-label="Fermer le menu" onClick={()=>setMenuOpen(false)}/><aside className="sb-menu-drawer" role="dialog" aria-modal="true" aria-label="Menu SWEETY"><div className="sb-menu-head"><span className="sb-brand">Sweety<i>.Biz</i></span><button type="button" onClick={()=>setMenuOpen(false)} aria-label="Fermer le menu">×</button></div><p className="sb-menu-kicker">EXPLORER LA BOUTIQUE</p>{MENU_LINKS.map(([key,label])=><button type="button" key={key} className={"sb-menu-link"+(tab===key?" is-active":"")} onClick={()=>{setMenuOpen(false);setMessage("");if(key==="cart"){setSheet("cart");return;}setTab(key);if(key==="photos")navigate("/finder");else if(key==="home")navigate("/");else if(key==="cat")navigate("/catalogue");else if(key==="fav")navigate("/favoris");else if(key==="orders")navigate("/commandes");}}><span>{label}</span><b>{key==="cart"&&cartCount?cartCount:"↗"}</b></button>)}<div className="sb-menu-foot">Le style qui te ressemble.</div></aside></div>}
    {(selected||sheet)&&<div className={'sb-sheet'+(selected&&location.pathname.startsWith('/produits/')?' is-product-page':'')}><button className="sb-backdrop" aria-label="Fermer" onClick={()=>{if(selected)closeProduct();setSheet('')}}/><div className={"sb-panel"+(sheet==='cart'?' is-cart-panel':'')}>
      {selected&&<><button className="sb-close" onClick={closeProduct}>×</button><div className="sb-product-carousel"><div className="sb-product-carousel-track" ref={selectedGalleryTrackRef} onScroll={syncGalleryFromSwipe}>{selectedGallery.length?selectedGallery.map((im,i)=><div className="sb-product-slide" key={im.id}><img src={im.url} alt={selected.name+" — photo "+(i+1)}/></div>):<div className="sb-product-slide"><span className="sb-image-fallback">Photo à ajouter</span></div>}</div></div><div className="sb-product-heading"><small className="sb-product-category">{categoryName(selected)}</small><h2>{selected.name}</h2><strong className="sb-product-price">{money(selected.price)}</strong><p className="sb-product-subline">La sélection SWEETY · Disponible selon les options</p></div><button type="button" className={'sb-detail-favorite'+(isFavorite(selected)?' is-active':'')} onClick={()=>toggleFavorite(selected)}>{isFavorite(selected)?'♥ Enregistré dans tes favoris':'♡ Ajouter aux favoris'}</button>{orderedOptionTypes.map(t=><section className="sb-option-group" key={t.id}><h3>{t.name}</h3><div className={(t.kind==='color'||t.name.toLowerCase().includes('couleur'))?'sb-color-options':'sb-size-options'}>{(t.option_values||[]).slice().sort((a,b)=>Number(a.label)-Number(b.label)).map(v=>{const im=selected.product_images?.find(x=>x.id===v.image_id);const isSize=t.name.toLowerCase().includes('pointure');const isColor=t.kind==='color'||t.name.toLowerCase().includes('couleur');const globalUnavailable=isSize&&v.is_available===false;const colorType=productOptionTypes(selected).find(x=>x.name.toLowerCase().includes('couleur'));const sizeColor=colorType?.option_values?.find(x=>x.label===selectedOptions[colorType.name]);const pair=selected.product_variant_size_availability?.find(x=>x.color_value_id===sizeColor?.id&&x.size_value_id===v.id);const pairUnavailable=isSize&&!!sizeColor&&pair?.is_available===false;const unavailable=globalUnavailable||pairUnavailable;const active=selectedOptions[t.name]===v.label;return <button type="button" key={v.id} disabled={globalUnavailable} aria-pressed={active} className={(active?'is-selected ':'')+(unavailable?'is-unavailable':'')} onClick={()=>{if(isSize&&pairUnavailable){setSelectedOptions(o=>{const next={...o};delete next[t.name];return next;});setUnavailableChoice({size:v.label,color:selectedOptions[colorType?.name]});return;}if(isColor){setSelectedGalleryImageId(v.image_id||null);const sizeType=productOptionTypes(selected).find(x=>x.name.toLowerCase().includes('pointure'));const chosenSize=sizeType?.option_values?.find(x=>x.label===selectedOptions[sizeType?.name]);const matrix=chosenSize&&selected.product_variant_size_availability?.find(x=>x.color_value_id===v.id&&x.size_value_id===chosenSize.id);if(chosenSize&&matrix?.is_available===false){setSelectedOptions(o=>({...o,[t.name]:v.label}));setUnavailableChoice({size:chosenSize.label,color:v.label});return;}}setUnavailableChoice(null);setSelectedOptions(o=>({...o,[t.name]:v.label}));}} aria-label={isColor?'Couleur '+v.label:v.label} title={isColor?v.label:undefined}>{isColor&&<><span className="sb-color-thumb">{im?<img src={im.url} alt=""/>:<i style={{background:v.color_hex||'#ddd'}}/>}</span><span className="sb-color-label">{v.label}</span></>}{!isColor&&<span>{v.label}</span>}</button>})}</div></section>)}{unavailableChoice&&(()=>{const colorType=productOptionTypes(selected).find(t=>t.name.toLowerCase().includes('couleur'));const sizeType=productOptionTypes(selected).find(t=>t.name.toLowerCase().includes('pointure'));const sizeValue=sizeType?.option_values?.find(v=>v.label===unavailableChoice.size);const alternatives=(colorType?.option_values||[]).filter(c=>c.label!==unavailableChoice.color).filter(c=>selected.product_variant_size_availability?.find(x=>x.color_value_id===c.id&&x.size_value_id===sizeValue?.id)?.is_available===true);return <section className="sb-unavailable-card"><div className="sb-unavailable-heading"><span>!</span><div><b>Cette combinaison n’est pas disponible</b><small>Le {unavailableChoice.size} n’est pas proposé en {unavailableChoice.color}.</small></div></div>{alternatives.length>0?<><p>Bonne nouvelle : cette pointure existe dans une autre couleur.</p><div className="sb-alternative-list">{alternatives.map(c=>{const im=selected.product_images?.find(x=>x.id===c.image_id);return <button type="button" key={c.id} onClick={()=>{setSelectedGalleryImageId(c.image_id||null);setSelectedOptions(o=>({...o,[colorType.name]:c.label,[sizeType.name]:unavailableChoice.size}));setUnavailableChoice(null);}}>{im?<img src={im.url} alt={c.label}/>:<i style={{background:c.color_hex||'#ddd'}}/>}<span><b>{c.label}</b><small>Pointure {unavailableChoice.size} disponible</small></span><strong>Choisir <span>›</span></strong></button>})}</div></>:<p>Aucune autre couleur n’est actuellement proposée dans cette pointure. Essaie une autre pointure.</p>}<button type="button" className="sb-preorder-inline" onClick={()=>requestPreorder(selected,unavailableChoice.size,unavailableChoice.color)}>Demander une précommande ↗</button><button type="button" className="sb-unavailable-dismiss" onClick={()=>setUnavailableChoice(null)}>Choisir une autre combinaison</button></section>})()}<div className="sb-quantity"><button type="button" aria-label="Retirer un article" onClick={()=>setQty(q=>Math.max(1,q-1))} disabled={qty<=1}>−</button><b>{qty} article(s)</b><button type="button" aria-label="Ajouter un article" onClick={()=>setQty(q=>Math.min(99,q+1))} disabled={qty>=99}>+</button></div>{(selected.supplements||[]).filter(s=>s.is_active).length>0&&<section className="sb-supplements"><h3>Accessoires en supplément</h3><p className="sb-muted">Facultatif : ajoute des chaussettes à cette paire.</p>{selected.supplements.filter(s=>s.is_active).map(s=><div className="sb-supplement" key={s.id}><label className="sb-supplement-toggle"><input type="checkbox" checked={!!selectedSupplements[s.id]} onChange={e=>setSelectedSupplements(current=>{const next={...current};if(e.target.checked)next[s.id]={id:s.id,options:{}};else delete next[s.id];return next})}/><span><b>{s.name}</b><small>{money(s.price)} / paire</small></span></label>{selectedSupplements[s.id]&&(s.supplement_option_types||[]).map(o=><div className="sb-supplement-choice" key={o.id}><b>{o.name}</b>{o.name.toLowerCase().includes('couleur')?<div className="sb-sock-color-options">{(o.values||[]).map(v=><button type="button" key={v} aria-pressed={selectedSupplements[s.id]?.options?.[o.name]===v} className={selectedSupplements[s.id]?.options?.[o.name]===v?'is-selected':''} onClick={()=>setSelectedSupplements(current=>({...current,[s.id]:{...current[s.id],options:{...current[s.id].options,[o.name]:v}}}))}>{o.value_images?.[v]?<img src={o.value_images[v]} alt={'Chaussettes '+v}/>:<i className={'sock-dot sock-dot--'+v.toLowerCase()}/>}<span>{v}</span></button>)}</div>:<label className="sb-supplement-option"><select value={selectedSupplements[s.id]?.options?.[o.name]||''} onChange={e=>setSelectedSupplements(current=>({...current,[s.id]:{...current[s.id],options:{...current[s.id].options,[o.name]:e.target.value}}}))}><option value="">Choisir {o.name.toLowerCase()}</option>{(o.values||[]).map(v=><option key={v} value={v}>{v}</option>)}</select></label>}</div>)}</div>)}</section>}<section className="sb-product-accordions" aria-label="Informations produit">
          <details className="sb-product-accordion" open><summary>Description</summary><div className="sb-accordion-content"><p>{selected.description || 'Une paire sélectionnée avec soin par SWEETY. Découvre ses détails et choisis les options disponibles avant de l’ajouter au panier.'}</p></div></details>
          <details className="sb-product-accordion"><summary>Guide des tailles</summary><div className="sb-accordion-content"><p>Choisis ta pointure dans les options du produit. Si tu hésites entre deux tailles, contacte-nous avant de commander afin que nous puissions te conseiller.</p>{orderedOptionTypes.filter(t=>t.name.toLowerCase().includes('pointure')).map(t=><div className="sb-size-guide-values" key={t.id}><b>Pointures proposées</b><span>{(t.option_values||[]).map(v=>v.label).join(' · ') || 'À confirmer avec la boutique'}</span></div>)}</div></details>
          <details className="sb-product-accordion"><summary>Livraison</summary><div className="sb-accordion-content"><p>{deliveryEstimate}. Les frais dépendent de la zone sélectionnée au moment de la commande. Le retrait sur place est proposé lorsqu’il est disponible.</p><small>Les modalités exactes sont confirmées par SWEETY avant validation.</small></div></details>
          <details className="sb-product-accordion"><summary>Retours et remboursements</summary><div className="sb-accordion-content"><p>Les conditions détaillées de retour et de remboursement seront publiées prochainement dans la politique dédiée de SWEETY.</p><small>En cas de question avant de commander, contacte directement la boutique.</small></div></details>
        </section>}{!canAddSelected&&<p className="sb-option-hint">Choisis une pointure et complète les options des accessoires sélectionnés.</p>}<button className="sb-btn sb-primary" disabled={!canAddSelected} onClick={()=>add(selected,qty,selectedOptions,(selected.supplements||[]).filter(s=>selectedSupplements[s.id]).map(s=>({...s,options:selectedSupplements[s.id].options||{}})))}>Ajouter au panier</button>{similarProducts(selected).length>0&&<section className="sb-similar"><div><small>À DÉCOUVRIR AUSSI</small><h3>Des modèles dans le même esprit</h3></div><div className="sb-similar-row">{similarProducts(selected).map(p=><button type="button" className="sb-similar-card" key={p.id} onClick={()=>openProduct(p)}><span>{imageOf(p)?<img src={imageOf(p)} alt={p.name}/>:<i>Photo à venir</i>}</span><b>{p.name}</b><small>{money(p.price)}</small></button>)}</div></section>}</>}
      {sheet==='cart'&&<><button className="sb-close" onClick={()=>setSheet('')}>×</button><h2>Panier</h2><p className="sb-cart-intro">Retrouve tes coups de cœur avant de valider ta commande.</p>{cartItems.map(x=><div className="sb-line sb-cart-line" key={x.key}><button type="button" className="sb-cart-remove" onClick={()=>changeQty(x.key,0)} aria-label={"Retirer "+x.product.name+" du panier"} title="Retirer cet article">×</button>{cartImageOf(x.product,x.options)?<img className="sb-cart-thumb" src={cartImageOf(x.product,x.options)} alt={x.product.name} loading="lazy"/>:<div className="sb-cart-thumb sb-cart-thumb-empty" aria-hidden="true">S</div>}<span className="sb-cart-info"><b className="sb-cart-product-name">{x.product.name}</b><small>{Object.entries(x.options||{}).map(([k,v])=>k+' : '+v).join(' · ')||money(x.product.price)}</small>{(x.supplements||[]).map(s=><small key={s.id}>+ {s.name} · {money(s.price)}{Object.entries(s.options||{}).map(([k,v])=>' · '+k+' : '+v).join('')}</small>)}<div className="sb-cart-controls"><div className="sb-quantity"><button type="button" aria-label="Diminuer la quantité" onClick={()=>changeQty(x.key,x.qty-1)} disabled={x.qty<=1}>−</button><b>{x.qty}</b><button type="button" aria-label="Augmenter la quantité" onClick={()=>changeQty(x.key,x.qty+1)} disabled={x.qty>=99}>+</button></div></div></span><strong>{money((Number(x.product.price||0)+x.supplements.reduce((a,s)=>a+Number(s.price||0),0))*x.qty)}</strong></div>)}{!cartItems.length&&<p className="sb-empty">Votre panier est vide.</p>}{cartItems.length>0&&<>{promoProgress.length>0&&<section className="sb-promo-progress" aria-label="Progression des avantages promotionnels"><div className="sb-promo-heading"><span className="sb-promo-heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 8h12l1 13H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 12h.01M15 12h.01"/></svg></span><span><small>AVANTAGES SWEETY</small><b>Encore un petit effort, tes avantages approchent.</b></span></div>{promoProgress.map(p=><div className="sb-promo-item" key={p.id}><div className="sb-promo-item-head"><span className="sb-promo-type-icon" aria-hidden="true">{p.type==='free_shipping'?<svg viewBox="0 0 24 24"><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/></svg>:p.type==='gift'?<svg viewBox="0 0 24 24"><path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15M12 6H8a2 2 0 1 1 2-2c0 2 2 2 2 2Zm0 0h4a2 2 0 1 0-2-2c0 2-2 2-2 2Z"/></svg>:<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4zM8 16l8-8M9 8h.01M15 16h.01"/></svg>}</span><span><b>{p.name}</b><small>{p.achieved?(p.type==='free_shipping'?'Livraison gratuite débloquée':p.type==='gift'?'Ton cadeau est débloqué':'Promotion débloquée'):`Encore ${p.threshold_kind==='amount'?money(p.remaining):p.remaining+' article(s)'} pour ${p.type==='free_shipping'?'obtenir la livraison gratuite':p.type==='gift'?'débloquer ton cadeau':'atteindre cet avantage'}`}</small></span><span className={'sb-promo-status'+(p.achieved?' is-achieved':'')}>{p.achieved?'✓':Math.round(p.progress)+'%'}</span></div><div className="sb-promo-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(p.progress)}><i style={{width:p.progress+'%'}}/></div><div className="sb-promo-foot"><span>{p.threshold_kind==='quantity'?p.current+' / '+p.threshold+' article(s)':money(p.current)+' / '+money(p.threshold)}</span>{p.type==='gift'&&p.gift&&<b>Cadeau : {p.gift.name}</b>}</div></div>)}</section>}<div className="sb-cart-price-summary">{promoDiscount>0&&<div className="sb-discount-row"><span>Remise SWEETY</span><b>−{money(promoDiscount)}</b></div>}<div className="sb-total"><span>Total après promotion</span><b>{money(discountedTotal)}</b></div></div><button className="sb-btn sb-primary" onClick={()=>{setSheet('checkout');setForm(account)}}>Finaliser la commande</button></>}</>}
      {sheet==='checkout'&&<><button className="sb-close" onClick={()=>setSheet('cart')}>‹</button><h2>Finaliser la commande</h2><div className="sb-checkout-progress" aria-label="Étape 2 sur 3 : livraison"><div className="is-done"><i>✓</i><span>Panier</span></div><b className="is-done"/><div className="is-current"><i>2</i><span>Livraison</span></div><b/><div><i>3</i><span>Confirmation</span></div></div><form className="sb-form" onSubmit={submitOrder}><label>Nom complet<input name="name" required minLength="2" defaultValue={form.name||account.name||''}/></label><label>Téléphone<input name="phone" type="tel" required defaultValue={form.phone||account.phone||''}/></label><label>Ville<input name="city" required defaultValue={form.city||account.city||''}/></label><section className="sb-fulfillment"><h3>Comment souhaites-tu recevoir ta commande ?</h3><div className="sb-fulfillment-options"><button type="button" className={fulfillment==='delivery'?'is-active':''} onClick={()=>{setFulfillment('delivery');setZoneId('')}}><b>Livraison</b><small>À ton adresse</small></button><button type="button" className={fulfillment==='pickup'?'is-active':''} onClick={()=>{setFulfillment('pickup');setZoneId(pickupZone?.id||'')}}><b>Retrait sur place</b><small>Sans frais</small></button></div></section>{fulfillment==='delivery'?<><label>Quartier<input name="district" required/></label><label>Précisions de livraison<input name="address" /></label><label>Heure souhaitée (facultatif)<input name="delivery_time" type="time"/><small className="sb-muted">Choisis une heure qui t’arrange. Nous te confirmerons la disponibilité.</small></label><label>Zone de livraison<select value={zoneId} onChange={e=>setZoneId(e.target.value)} required><option value="">Choisir une zone</option>{deliveryZones.map(z=><option key={z.id} value={z.id}>{z.name} · {money(z.fee)}</option>)}</select></label><div className="sb-delivery-info"><b>Livraison & délais</b><span>Frais selon la zone sélectionnée. {deliveryEstimate}</span></div></>:<div className="sb-delivery-info"><b>Retrait sur place · 0 FCFA</b><span>{pickupAddress||'L’adresse du point de retrait sera communiquée par WhatsApp après confirmation.'}</span><small>Choisis le retrait et nous te confirmerons les modalités par WhatsApp.</small></div>}<p className="sb-muted">Paiement et confirmation à convenir avec la boutique après l’enregistrement.</p><div className="sb-checkout-summary"><div><span>Sous-total</span><b>{money(total)}</b></div>{promoDiscount>0&&<div className="sb-discount-row"><span>Remise SWEETY</span><b>−{money(promoDiscount)}</b></div>}<div><span>Total produits après remise</span><b>{money(discountedTotal)}</b></div><div><span>{fulfillment==='pickup'?'Retrait':'Livraison'}</span><b>{fulfillment==='pickup'?'Gratuit':freeShippingUnlocked?'Offerte':selectedZone?money(selectedZone.fee):"À calculer"}</b></div><div className="sb-total"><span>Total estimé</span><b>{money(discountedTotal+Number(fulfillment==='pickup'||freeShippingUnlocked?0:selectedZone?.fee||0))}</b></div><p>Le montant définitif est recalculé et confirmé par SWEETY à l’enregistrement.</p></div>{message&&<p className="sb-error">{message}</p>}<button className="sb-btn sb-primary" disabled={busy}>{busy?'Enregistrement…':'Confirmer la commande'}</button></form></>}
      {sheet==='notifications'&&<><button className="sb-close" onClick={()=>setSheet('')}>×</button><h2>Notifications</h2>{notifications.length?notifications.map(n=><div className="sb-line" key={n.id}><span><b>{n.title}</b><small>{n.body}</small></span></div>):<p className="sb-empty">Rien de nouveau pour le moment.</p>}</>}
    </div></div>}
    {message&&!sheet&&<div className="sb-toast"><span>{message}</span>{orderWhatsappUrl&&<a href={orderWhatsappUrl} target="_blank" rel="noopener noreferrer">Envoyer les détails sur WhatsApp ↗</a>}<button type="button" onClick={()=>{setMessage('');setOrderWhatsappUrl('')}} aria-label="Fermer">×</button></div>}
    <button type="button" className="sb-whatsapp-float" onClick={()=>wa('Bonjour Sweety Business, j’ai besoin d’aide concernant votre boutique.')} aria-label="Contacter SWEETY Business sur WhatsApp"><span aria-hidden="true">◉</span><b>WhatsApp</b></button>
    <footer className="sb-footer"><div className="sb-footer-brand"><b>Sweety<i>.Biz</i></b><small>Le style qui te ressemble.</small></div><div className="sb-footer-links"><a href="mailto:sweetybusiness@outlook.fr">sweetybusiness@outlook.fr</a><Link to="/admin">Administration</Link></div><span>© {new Date().getFullYear()} SWEETY Business. Tous droits réservés.</span></footer>
  </div>;
}
