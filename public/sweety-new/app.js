function shoe(x){if(x.img){const u=esc(x.img);return `<span class="pimg"><img class="fond" src="${u}" alt="" aria-hidden="true"><img class="photo" src="${u}" alt="${esc(x.n)}"></span>`}
if(x.cat=="Montre"){const[a,b,w]=x.c;return `<svg viewBox="0 0 300 180" role="img" aria-label="${x.n}"><rect x="124" y="4" width="52" height="172" rx="18" fill="${b}"/><path d="M135 10v30M165 10v30M135 140v30M165 140v30" stroke="${w}" stroke-width="1.5" opacity=".4"/><rect x="208" y="82" width="14" height="16" rx="4" fill="#b08d57"/><circle cx="150" cy="90" r="62" fill="#c9a46a"/><circle cx="150" cy="90" r="53" fill="${a}"/><g stroke="${w}" stroke-width="4" stroke-linecap="round"><path d="M150 43v9M150 128v9M103 90h9M188 90h9"/><path d="M150 90l-22-18M150 90l30-26"/></g><path d="M150 90l8 36" stroke="#c9a46a" stroke-width="2"/><circle cx="150" cy="90" r="5" fill="#c9a46a"/></svg>`}
const[a,b,w]=x.c,h=x.cat=="High",r=x.cat=="Running";
return `<svg viewBox="0 0 300 180" role="img" aria-label="${x.n}">
<path d="M28 ${h?40:72} Q55 ${h?32:66} 92 ${h?48:76} L120 70 Q165 108 232 112 Q280 118 280 140 L26 142 Q18 105 28 ${h?40:72}Z" fill="${a}"/>
<path d="M28 ${h?40:72} Q55 ${h?32:66} 92 ${h?48:76} L88 ${h?62:86} Q55 ${h?50:80} 30 ${h?56:86}Z" fill="${b}"/>
<path d="M26 100 Q68 96 82 142 L26 142Z M214 142 Q222 112 262 120 Q280 127 280 142Z" fill="${b}"/>
<path d="M70 132 Q130 128 196 ${r?84:96}" stroke="${b}" stroke-width="${r?16:11}" fill="none" stroke-linecap="round"/>
<g stroke="${w}" stroke-width="6" stroke-linecap="round"><path d="M117 82l18-13M133 93l18-13M151 101l18-13M171 107l17-12"/></g>
<path d="M22 140 L282 140 Q286 ${r?172:164} 254 ${r?168:164} L48 ${r?170:164} Q20 164 22 140Z" fill="${w}"/>
<path d="M30 ${r?160:157} L270 ${r?158:156}" stroke="${b}" stroke-width="${r?5:2}" opacity=".6"/></svg>`}

const P=[],SN=[],WA=[];
const isW=p=>p.cat==="Montre";
const supsOf=p=>p.supplements||[];
const linePrice=l=>get(l.id).p+(l.sups||[]).reduce((t,x)=>t+Number(supsOf(get(l.id)).find(s=>s.id===x.id)?.price||0),0);
const POL=[
["Conditions générales de vente","<p>Les commandes sont préparées à partir des articles et options sélectionnés dans le catalogue. Les prix, frais de livraison et modalités de paiement applicables sont présentés au client avant la confirmation de sa commande.</p><p>Une commande payée par Mobile Money reste en attente de validation jusqu'à la vérification effective du paiement par Sweety.</p>"],
["Conditions de livraison","<p>Les zones desservies, les frais et les délais estimatifs sont communiqués au moment de la commande. Les délais peuvent varier selon la zone, la disponibilité des livreurs et les circonstances indépendantes de Sweety.</p><p>Lorsque Sweety ne dispose pas de livreur disponible, la livraison peut être confiée à un coursier partenaire, notamment via des plateformes telles que <strong>Yango ou Gozem</strong>, selon leur disponibilité. Le client peut être informé du recours à ce coursier pour la remise de sa commande.</p><p>Le client doit fournir un numéro joignable ainsi qu'une adresse et des indications suffisamment précises pour permettre la livraison.</p>"],
["Préparation et service client","<p>Chaque paire est préparée et emballée dans son carton, avec un sachet transparent. Des chaussettes sont ajoutées lorsqu'elles sont indiquées dans l'offre ou la commande.</p><p>Un petit cadeau peut parfois être ajouté au colis. Ce geste est aléatoire, dépend des disponibilités et n'est jamais garanti ni dû avec une commande.</p><p>Sweety fait de son mieux pour répondre aux messages des clients, les tenir informés et traiter les commandes dans les meilleurs délais. Le temps de réponse peut varier selon l'affluence et les horaires de service.</p>"],
["Paiement Mobile Money et vérification","<p>Après avoir passé sa commande, le client effectue le transfert Mobile Money vers le numéro et pour le montant communiqués par Sweety, puis transmet une capture d'écran de la transaction et, si disponible, sa référence.</p><p><strong>Un paiement est accepté uniquement après vérification.</strong> Les informations de la preuve doivent correspondre à la commande : montant, destinataire, référence et éléments de la transaction. La capture d'écran constitue une preuve à examiner ; elle ne vaut pas à elle seule confirmation du paiement. Tant que la transaction n'est pas vérifiée, la commande conserve le statut « paiement en attente » et ne peut pas être considérée comme payée.</p><p>Si le client n'envoie pas sa preuve, Sweety peut lui adresser des rappels afin qu'il transmette la capture ou la référence de transaction. Sans preuve exploitable ni paiement vérifiable dans le délai communiqué au client, la commande peut être annulée.</p><p>Une capture ancienne, modifiée, réutilisée ou qui ne correspond pas à la transaction attendue sera refusée. En cas de doute, Sweety peut demander des informations complémentaires et vérifier la transaction avant toute remise de la commande.</p><p>En cas de tentative de fraude délibérée établie, Sweety se réserve le droit d'annuler la commande, de refuser de nouvelles commandes ou de suspendre l'accès au compte concerné. Les éléments utiles peuvent être conservés et transmis au prestataire de paiement ou aux autorités compétentes lorsque cela est justifié. Une simple erreur ou un retard de confirmation ne constitue pas, à lui seul, une preuve de fraude.</p>"],
["Retours et échanges","<p>Toute demande de retour ou d'échange doit être signalée dans les <strong>3 jours suivant la réception</strong> de la commande.</p><p>Une paire peut être présentée pour un échange si elle est propre, intacte et n'a pas été portée à l'extérieur. Le client peut l'avoir simplement essayée à l'intérieur pour vérifier la pointure. Si elle serre ou ne convient pas, il peut se présenter chez Sweety pour demander un échange, sous réserve de disponibilité.</p><p>Une paire sale, abîmée par l'usage ou portée à l'extérieur ne peut pas être reprise ni échangée. Les articles endommagés ou non conformes doivent être signalés rapidement, avec des photos et le numéro de commande.</p>"],
["Politique de confidentialité","[À compléter : données collectées, usage, durée de conservation et contact.]"],
["Mentions légales","[À compléter : identité légale de l'entreprise, numéro d'enregistrement et adresse.]"]
];
const EX=[];
const CODES={SWEETY10:{t:"15 %",min:0,percent:15}};
let SHIP=[];const PAY=["MTN Mobile Money","Espèces à la réception"];
const f=n=>Math.round(n).toLocaleString("fr-FR")+" FCFA";
const bg=x=>`background:linear-gradient(160deg,${x.bg[0]},${x.bg[1]})`;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const get=id=>P.find(p=>p.id==id);
const S={opts:{},sopts:{},v:"accueil",id:null,vi:0,photo:0,size:null,ex:new Set(),uni:"Sneakers",strap:0,grav:"",proof:"",proofFile:null,ref:"",filter:"Tout",q:"",sort:"0",one:false,fav:new Set(),cart:[],extra:{},code:"",couponInput:"",scratch:false,msg:"",step:1,ship:0,pay:0,form:{nom:"",tel:"",adr:""},pop:null,done:null,pendingMtn:null,submitting:false,authUser:null,profile:{name:"",phone:"",city:"Cotonou",district:"",address:"",landmark:""},profileLoading:false,profileSaving:false,profileMessage:"",authMode:"login",authBusy:false,authMessage:"",authError:false};
function autoPromoApplies(){const lines=S.cart.map(line=>({line,qty:line.q,amount:linePrice(line)*line.q}));return (STORE?.promotions||[]).some(promo=>{const eligible=lines.filter(({line})=>promo.applies_to_all||(STORE?.promotionProducts||[]).some(link=>link.promotion_id===promo.id&&link.product_id===line.id));const metric=promo.threshold_kind==="quantity"?eligible.reduce((n,x)=>n+x.qty,0):eligible.reduce((n,x)=>n+x.amount,0);return metric>=Number(promo.threshold||0)})}
function totals(){const sub=S.cart.reduce((sum,line)=>sum+linePrice(line)*line.q,0);const zone=SHIP[S.ship];const quote=zone&&BACKEND?BACKEND.getShippingQuote(zone.id,S.cart):null;const ship=quote?quote.fee:(zone?zone.fee:0);const promoCode=CODES[S.code];const code=promoCode&&!autoPromoApplies()?Math.min(sub,Math.round(sub*promoCode.percent/100)):0;return{n:S.cart.reduce((sum,line)=>sum+(isW(get(line.id))?0:line.q),0),sub,bundle:0,code,net:sub-code,ship,total:sub-code+ship}}const count=()=>S.cart.reduce((t,l)=>t+l.q,0);
const $=q=>document.querySelector(q);
const ORDER={accueil:0,home:1,favs:2,item:3,cart:4,checkout:5,login:6,account:7};
function go(v,id){const d=ORDER[v]>=ORDER[S.v]?"in-r":"in-l";if(id!==undefined&&id!==null){const product=get(id);if(!product){S.msg="Ce produit n'est plus disponible.";S.v="home";draw(d);return}S.id=product.id;S.uni=isW(product)?"Montres":"Sneakers";S.photo=0;S.strap=0;S.grav="";S.vi=0;S.scratch=false;S.size=null;S.ex=new Set();S.opts={};S.sopts={}}S.v=v;S.pop=null;S.msg="";draw(d);scrollTo(0,0)}
function set(o){Object.assign(S,o);draw()}
function fav(id){S.fav.has(id)?S.fav.delete(id):S.fav.add(id);draw()}
const price=p=>`${f(p.p)}${p.old?`<s>${f(p.old)}</s>`:""}`;
const card=p=>`<div class="pc glass" onclick="go('item','${p.id}')">${p.old?`<span class="off">-${Math.round((1-p.p/p.old)*100)} %</span>`:""}<span class="ph" style="${bg(p)}">${shoe(p)}</span><button class="heart" aria-label="Favori" onclick="event.stopPropagation();fav('${p.id}')">${heart(p.id)}</button><span class="tx"><b>${p.n}</b>${price(p)}</span><button class="plus" aria-label="Choisir">+</button></div>`;
function catalog(){const W=S.uni=="Montres";let l=(W?WA:SN).filter(p=>(W||S.filter=="Tout"||(S.filter=="Promos"?p.old:p.cat==S.filter))&&p.n.toLowerCase().includes(S.q.toLowerCase()));
if(S.sort!="0")l=[...l].sort((a,b)=>S.sort=="1"?a.p-b.p:b.p-a.p);
return`<div class="bar"><span>${l.length} modèle${l.length>1?"s":""}</span><span><button onclick="set({one:!S.one})">${S.one?ic("grid")+" Grille":ic("large")+" Grand"}</button></span></div><div class="grid ${S.one?"one":""}">${l.map(card).join("")}</div>${l.length?"":'<p class="mut">Aucun modèle trouvé.</p>'}`}
function heroImg(src,alt){return `<img class="hero-img" src="${esc(src)}" alt="${alt}">`}
const heroMedia=(s,alt)=>s.videoUrl?`<video class="hero-img" src="${esc(s.videoUrl)}" ${s.image?`poster="${esc(s.image)}"`:""} autoplay muted loop playsinline preload="metadata" aria-label="${alt}"></video>`:heroImg(s.image,alt);
function dots(el){const i=Math.round(el.scrollLeft/el.clientWidth);el.parentElement.querySelectorAll(".dots i").forEach((d,k)=>d.classList.toggle("on",k===i))}
function slides(){const all=(STORE?.visuals?.hero_slides||[]).filter(s=>s.image||s.videoUrl),x=P[0],src=x.v[0].img||x.img;
const pane=(t,sub,act)=>`<div class="pane glass"><div><b>${t}</b><br>${sub}</div><button class="pill" onclick="${act}">Découvrir</button></div>`;
if(!all.length)return (src?heroImg(src,x.n):`<div class="stage">${shoe(x)}<div class="floor"></div></div>`)+pane(x.n,price(x),`go('item','${x.id}')`);
return `<div class="slides" onscroll="dots(this)">${all.map(s=>{const p=s.productId&&get(s.productId);return `<div class="slide-v">${heroMedia(s,esc(s.title||"Bannière"))}${pane(esc(s.title||"")||p?.n||"Sweety",esc(s.subtitle||""),p?`go('item','${p.id}')`:"go('home')")}</div>`}).join("")}</div>${all.length>1?`<div class="dots">${all.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}`}
// Produits choisis dans l'admin (Vitrine) ; à défaut, une sélection automatique.
function chosen(key,fallback){const l=(STORE?.visuals?.[key]||[]).map(get).filter(Boolean);return l.length?l:fallback}
function inspirations(){const all=(STORE?.visuals?.gallery||[]).filter(g=>g.src||g.video);if(!all.length)return"";
return `<section class="sec"><h2 style="font-weight:700">Inspirations</h2><div class="looks">${all.map(g=>{const p=g.productId&&get(g.productId);return `<article class="lk" style="background:#24403a">${g.src?`<div class="full">${shoe({img:g.src,n:g.title||"Inspiration"})}</div>`:`<video class="full" src="${esc(g.video)}" muted loop autoplay playsinline></video>`}<h3>${esc(g.title||"")}</h3>${p?`<div class="foot glass"><div><b>${p.n}</b><br>${f(p.p)}</div><button class="pill" onclick="go('item','${p.id}')">Voir</button></div>`:""}</article>`}).join("")}</div></section>`}
const ICO={trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',heart:'<path d="M12 20S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 20 12 20Z"/>',shoe:'<path d="M3 17V8l5 2 3-2 4 5 5 1c1 .3 1 1 1 3zM3 20h18M11 11l2-2M13 13l2-2"/>',form:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5"/>',box:'<path d="M12 3 21 7.5v9L12 21l-9-4.5v-9zM3 7.5l9 4.5 9-4.5M12 12v9"/>',truck:'<path d="M2 6h12v10H2zM14 10h4l4 3v3h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',store:'<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6"/>',camera:'<path d="M4 8h4l2-3h4l2 3h4v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/>',lock:'<path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/>',check:'<path d="m5 12 5 5 9-10"/>',grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',large:'<path d="M4 4h16v7H4zM4 14h16v6H4z"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
const heart=id=>`<svg class="ic ${S.fav.has(id)?"full":""}" viewBox="0 0 24 24" aria-hidden="true">${ICO.heart}</svg>`;
const cover=p=>{const src=p.v[0].img||p.img;return src?`<img class="cov" src="${esc(src)}" alt="${p.n}" loading="lazy">`:`<span class="cov" style="${bg(p)}">${shoe(p)}</span>`};
const head=(t,sub,act)=>`<div class="hh"><div><h2>${t}</h2>${sub?`<small>${sub}</small>`:""}</div>${act?`<button onclick="${act}">Tout voir →</button>`:""}</div>`;
function categoryList(){return (STORE?.categories||[]).map(c=>({name:c.name,items:P.filter(p=>p.k===c.name)})).filter(c=>c.items.length)}
function pickCat(i){const c=categoryList()[i];S.uni=isW(c.items[0])?"Montres":"Sneakers";S.filter=c.name;S.q="";go("home")}
function seeAll(){S.uni=SN.length?"Sneakers":"Montres";S.filter="Tout";S.q="";go("home")}
const tile=p=>`<button class="nt" onclick="go('item','${p.id}')">${cover(p)}<span class="glass"><b>${p.n}</b>${f(p.p)}</span></button>`;
function ring3d(){const l=chosen("ring_products",SN.slice(0,6)).slice(0,8);return l.length>2?`<section class="sec">${head("La collection en 3D","Glisse pour faire tourner, touche pour ouvrir")}<div class="ring-box"><div class="ring">${l.map(p=>`<button class="glass" data-id="${p.id}">${cover(p)}<b>${p.n}</b><br>${f(p.p)}</button>`).join("")}</div></div></section>`:""}
function home(){
const x=P[0];if(!x)return `<div class="screen"><p class="mut">Catalogue indisponible.</p></div>`;
const cats=categoryList(),popular=P.filter(p=>p.isPopular),star=popular[0]||P[1],promos=STORE?.promotions||[];
return `<div class="screen home" style="padding-bottom:0"><div class="banner">${slides()}</div>
<div class="tape"><span>${"NOUVEAUTÉS SWEETY ✦ COMMANDE SANS COMPTE ✦ PAIEMENT MTN OU ESPÈCES ✦ ".repeat(3)}</span></div>
${cats.length?`<section class="sec">${head("Catégories","Choisis ton univers")}<div class="cg">${cats.map((c,i)=>`<button class="cc" onclick="pickCat(${i})">${cover(c.items[0])}<span><b>${esc(c.name)}</b><small>${c.items.length} article${c.items.length>1?"s":""}</small></span><i>→</i></button>`).join("")}</div></section>`:""}
<section class="sec">${head("Le catalogue","Notre sélection","seeAll()")}<div class="grid">${chosen("home_products",P.slice(0,6)).slice(0,6).map(card).join("")}</div><button class="btn" onclick="seeAll()">Voir tout le catalogue</button></section>
${inspirations()}
${ring3d()}
<section class="sec">${head("Nouveautés","Les derniers arrivés","seeAll()")}<div class="rail">${P.slice(0,8).map(tile).join("")}</div></section>
${star?`<section class="sec"><article class="spot">${cover(star)}<div class="glass"><small>${popular.length?"COUP DE CŒUR":"À DÉCOUVRIR"}</small><b>${star.n}</b><span>${f(star.p)}</span><button class="pill" onclick="go('item','${star.id}')">Voir le modèle</button></div></article></section>`:""}
${WA.length?`<section class="dark">${head("Montres","La touche finale")}<div class="rail">${WA.map(tile).join("")}</div></section>`:""}
${promos.length?`<section class="sec">${head("Offres en cours")}${promos.map(o=>`<div class="offer"><u>%</u><b>${esc(o.name)}</b></div>`).join("")}</section>`:""}
<section class="sec">${head("Comment commander")}<div class="flow">${[[ic("shoe"),"Choisis","ton article et ses options"],[ic("form"),"Valide","tes coordonnées et ta zone"],[ic("box"),"Reçois","en livraison ou au retrait"]].map(([e,t,d])=>`<div class="glass"><em>${e}</em><b>${t}</b><small>${d}</small></div>`).join("")}</div></section>
${SHIP.length?`<section class="sec">${head("Livraison et retrait")}<div class="zones glass">${SHIP.map(z=>`<div><span>${ic(z.is_pickup?"store":"truck")} ${esc(z.name)}</span><b>${z.fee?f(z.fee):"Gratuit"}</b></div>`).join("")}</div></section>`:""}
<section class="sec"><div class="cta-end"><h2>Trouve ta prochaine paire</h2><button class="pill" onclick="seeAll()">Voir tout le catalogue</button></div></section>${foot()}</div>`}
function shop(){const U=S.uni;return`<div class="screen" style="padding-bottom:0"><div class="wrap"><h1>La boutique</h1><div class="seg glass">${["Sneakers",...(WA.length?["Montres"]:[])].map(u=>`<button class="${U==u?"on":""}" onclick="set({uni:'${u}',q:''})">${u}</button>`).join("")}</div>
${U=="Accessoires"?exList():`<input class="search glass" placeholder="Rechercher un modèle" value="${esc(S.q)}" oninput="S.q=this.value;$('#list').innerHTML=catalog()">
${U=="Sneakers"?`<div class="promo"><b>Nos produits</b>Découvre les articles disponibles.<br><button onclick="set({filter:'Tout'})">Voir tous les produits</button></div><div class="chips">${["Tout",...(STORE?.categories||[]).map(c=>c.name)].map(c=>`<button class="chip ${S.filter==c?"on":""}" onclick="set({filter:'${c}'})">${c}</button>`).join("")}</div>`:""}
<div class="bar"><span>Trier</span><select aria-label="Trier" onchange="set({sort:this.value})">${["Sélection","Prix croissant","Prix décroissant"].map((t,i)=>`<option value="${i}" ${S.sort==i?"selected":""}>${t}</option>`).join("")}</select></div><div id="list">${catalog()}</div>`}</div>${foot()}</div>`}
const foot=()=>`<footer><b style="font-size:17px">Sweety</b><div class="fl">${["CGV","Livraison","Préparation & service","Paiement","Retours","Confidentialité","Mentions légales"].map((t,i)=>`<button onclick="set({pop:'pol${i}'})">${t}</button>`).join("")}</div><p>${STORE?.settings?.phone?"Téléphone "+esc(STORE.settings.phone):""}<br>${esc(STORE?.settings?.address||"")}</p><p style="opacity:.5">© 2026 Sweety</p></footer>`;
const watchUp=()=>{const w=WA.find(w=>!S.cart.some(l=>l.id==w.id));return w?`<button class="ex glass" onclick="go('item','${w.id}')"><span style="flex:none;width:76px;border-radius:16px;${bg(w)}">${shoe(w)}</span><span>${w.n}<small>${f(w.p)}</small></span><u>›</u></button>`:""};
function favs(){const l=P.filter(p=>S.fav.has(p.id));return`<div class="screen"><div class="wrap"><h1>Mes favoris</h1><div class="grid" style="margin-top:14px">${l.map(card).join("")}</div>${l.length?"":`<p class="mut">Touche le cœur sur une paire pour la garder ici.</p><button class="btn" onclick="go('home')">Voir la boutique</button>`}</div></div>`}
const exRow=(e,on,act,label)=>`<button class="ex glass ${on?"on":""}" onclick="${act}"><em>${e.i}</em><span>${e.n}<small>+ ${f(e.p)}</small></span><u>${label}</u></button>`;
const extraTypes=p=>(p.optionContract||[]).filter(o=>o.kind==="choice"||o.kind==="size");
const unit=p=>p.p+supsOf(p).filter(s=>s.is_required||S.ex.has(s.id)).reduce((t,s)=>t+Number(s.price||0),0);
function pick(type,i){const p=get(S.id),o=extraTypes(p)[type],label=String(o.values[i].label);if(o.kind==="size")S.size=label;else S.opts[o.name]=label;set({msg:""})}
function toggleSup(i){const s=supsOf(get(S.id))[i];S.ex.has(s.id)?S.ex.delete(s.id):S.ex.add(s.id);set({msg:""})}
function supOpt(i,k,value){const s=supsOf(get(S.id))[i];(S.sopts[s.id]=S.sopts[s.id]||{})[s.optionTypes[k].name]=value;S.msg=""}
function optionBlock(p,v,o,t){const size=o.kind==="size",current=size?S.size:S.opts[o.name];
const chips=o.values.map((x,i)=>({x,i})).filter(({x})=>!size||!Array.isArray(v.sizes)||v.sizes.includes(String(x.label)));
return `<div class="h3">${esc(o.name)}${size?`<button onclick="set({pop:'guide'})">Guide des pointures</button>`:""}</div><div class="sizes">${chips.map(({x,i})=>`<button class="size ${String(current)===String(x.label)?"on":""}" onclick="pick(${t},${i})">${esc(x.label)}</button>`).join("")}</div>`}
function supBlock(p){const l=supsOf(p);return l.length?`<div class="h3">Suppléments</div>`+l.map((s,i)=>{const on=s.is_required||S.ex.has(s.id);return `<button class="ex glass ${on?"on":""}" ${s.is_required?"":`onclick="toggleSup(${i})"`}>${s.image_url?`<span style="flex:none;width:56px">${shoe({img:s.image_url,n:s.name})}</span>`:""}<span>${esc(s.name)}<small>+ ${f(s.price)}${s.is_required?" · obligatoire":""}</small></span><u>${on?ic("check"):"+"}</u></button>${on?(s.optionTypes||[]).map((o,k)=>`<select class="field" aria-label="${esc(o.name)}" onchange="supOpt(${i},${k},this.value)"><option value="">${esc(o.name)}…</option>${(o.values||[]).map(x=>`<option ${(S.sopts[s.id]||{})[o.name]===x?"selected":""}>${esc(x)}</option>`).join("")}</select>`).join(""):""}`}).join(""):""}
function item(){const p=get(S.id);if(!p||!Array.isArray(p.v)||!p.v.length)return `<div class="screen"><div class="wrap"><h1>Produit introuvable</h1><p class="mut">Ce produit n'est plus disponible dans le catalogue.</p><button class="btn" onclick="go('home')">Retour au catalogue</button></div></div>`;const v=p.v[S.vi]||p.v[0],W=isW(p),watchPhotos=W?[...new Set([v.img,...(p.images||[]),p.img].filter(Boolean))]:[],watchSrc=watchPhotos[Math.min(S.photo,Math.max(0,watchPhotos.length-1))]||v.img||p.img;
const others=(W?WA:SN).filter(q=>q.id!=p.id).sort((a,b)=>(b.cat==p.cat)-(a.cat==p.cat)).slice(0,2),match=(W?SN:WA).slice(0,2);
return`<div class="screen"><div class="gal ${W?"watch-gal":""}" style="${W?"background:radial-gradient(85% 75% at 50% 42%,#315f4d 0%,#142a22 58%,#09130f 100%);height:430px":bg(v)}" onpointerdown="productSwipeStart(event)" onpointerup="productSwipeEnd(event)" onpointercancel="productSwipeCancel()"><button class="rnd" style="left:14px" aria-label="Retour" onclick="go('home')">‹</button><button class="rnd" style="right:14px" aria-label="Favori" onclick="fav('${p.id}')">${heart(p.id)}</button>${W?`<span class="watch-hero-tag">SWEETY <i>·</i> COLLECTION MONTRES</span>`:""}<div class="stage">${W?shoe({img:watchSrc,n:p.n}):shoe(v)}</div>${W?(watchPhotos.length>1?`<button class="gallery-arrow prev" aria-label="Photo précédente" onclick="changeProductImage(-1)">‹</button><button class="gallery-arrow next" aria-label="Photo suivante" onclick="changeProductImage(1)">›</button><div class="watch-photo-count">${S.photo+1} / ${watchPhotos.length}</div>`:""):(p.v.length>1?`<button class="gallery-arrow prev" aria-label="Image précédente" onclick="changeProductImage(-1)">‹</button><button class="gallery-arrow next" aria-label="Image suivante" onclick="changeProductImage(1)">›</button><div class="product-dots" aria-label="Variante ${S.vi+1} sur ${p.v.length}">${p.v.map((_,i)=>`<button class="${i===S.vi?"on":""}" aria-label="Afficher ${p.v[i].name}" onclick="set({vi:${i},size:null,msg:''})"></button>`).join("")}</div>`:"")}</div>${W&&watchPhotos.length>1?`<div class="watch-thumbs">${watchPhotos.map((src,i)=>`<button class="${i===S.photo?"on":""}" aria-label="Afficher la photo ${i+1}" onclick="set({photo:${i}})"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}
<div class="wrap ${W?"watch-wrap":""}" style="padding-bottom:60px">${scratchCard()}<div class="${W?"watch-title-block":""}">${W?`<span class="watch-overline">L’ART DU DÉTAIL</span>`:""}<h1 style="margin-top:18px">${p.n}</h1><div class="watch-price" style="font-size:18px">${price(p)}</div></div>
<div class="${W?"watch-variant-panel":""}"><div class="h3">${W?"Choisis ton cadran":"Couleur : "+v.name}</div><div class="vars">${p.v.map((w,i)=>`<button class="glass ${S.vi==i?"on":""}" onclick="set({vi:${i},photo:0,size:null,msg:''})"><span style="${bg(w)}">${shoe(w)}</span>${w.name}</button>`).join("")}</div></div>
${extraTypes(p).map((o,t)=>optionBlock(p,v,o,t)).join("")}<div class="err" role="alert">${S.msg}</div>
<div class="h3">Description</div><p style="font-size:13px;line-height:1.6;margin-bottom:12px">${p.d}</p>
<details class="glass"><summary>Livraison et retrait</summary><p>${SHIP.map(z=>`${esc(z.name)} : ${z.fee?f(z.fee):"gratuit"}`).join("<br>")}</p></details>
${supBlock(p)}
${match.length?`<div class="h3">${W?"Complète avec une paire":"Ajoute une montre à ton look"}</div><div class="grid">${match.map(card).join("")}</div>`:""}
${others.length?`<div class="h3">Tu aimeras aussi</div><div class="grid">${others.map(card).join("")}</div>`:""}</div></div>
<div class="buy glass"><div>Total<b>${f(unit(p))}</b></div><button class="pill" id="add" onclick="add()">Ajouter au panier</button></div>`}
function fail(msg){S.msg=esc(msg);draw();$(".err")?.scrollIntoView({block:"center"})}
function add(){const p=get(S.id),v=p.v[S.vi]||p.v[0];
for(const o of extraTypes(p)){if(!(o.kind==="size"?S.size:S.opts[o.name]))return fail("Choisis « "+o.name+" ».")}
const sups=[];for(const s of supsOf(p)){if(!s.is_required&&!S.ex.has(s.id))continue;const options={...(S.sopts[s.id]||{})};for(const o of s.optionTypes||[])if(!options[o.name])return fail("Choisis « "+o.name+" » pour "+s.name+".");sups.push({id:s.id,name:s.name,options})}
const opts={...S.opts},key=JSON.stringify([S.id,S.vi,S.size,opts,sups]),line=S.cart.find(l=>l.key===key);
line?line.q++:S.cart.push({key,id:S.id,vi:S.vi,size:S.size,opts,sups,q:1});S.ex=new Set();S.msg="";set({pop:"added"})}
const lineText=(l,v)=>esc([v.name,l.size,...Object.values(l.opts||{}),...(l.sups||[]).map(s=>"+ "+s.name)].filter(Boolean).join(" · "));
function removeLine(i){S.cart.splice(i,1);S.msg="";draw()}
function qty(i,d){S.msg="";S.cart[i].q+=d;if(S.cart[i].q<1)S.cart.splice(i,1);if(!S.cart.length)S.extra={};draw()}
function apply(c){c=String(c||"").trim().toUpperCase();const x=CODES[c];if(!x){S.code="";S.msg="Code inconnu.";draw();return}if(autoPromoApplies()){S.code="";S.msg="Code non cumulable avec une promotion déjà appliquée.";draw();return}S.code=c;S.msg="Code "+c+" activé : -"+x.t+".";draw()}
function revealScratch(){S.scratch=true;S.code="SWEETY10";S.couponInput="SWEETY10";S.msg="Code SWEETY10 révélé. Il est prêt pour ton panier.";draw()}
function scratchCard(){return '<section class="scratch-card glass" aria-label="Code promotionnel, une utilisation par client"><div class="scratch-copy"><b>Gratte pour -15 %</b><small>1 fois par client</small></div><div class="scratch-surface '+(S.scratch?'revealed':'')+'">'+(S.scratch?'<span class="scratch-reward">SWEETY10 · -15 %</span>':'<button type="button" onclick="revealScratch()">GRATTER ✦</button>')+'</div></section>'}
function couponBox(){return '<section class="coupon-box glass"><b>Code de réduction</b><div class="coupon-entry"><input class="field" placeholder="Ex. SWEETY10" value="'+esc(S.couponInput)+'" oninput="S.couponInput=this.value"><button class="pill" onclick="apply(S.couponInput)">Appliquer</button></div>'+(S.msg?'<small class="coupon-feedback">'+esc(S.msg)+'</small>':'')+(autoPromoApplies()?'<small class="coupon-feedback">Une promotion est déjà appliquée : SWEETY10 ne se cumule pas avec elle.</small>':'')+'</section>'}
function summary(){const t=totals();return`<div class="sum glass"><div><span>Sous-total</span><span>${f(t.sub)}</span></div>${t.bundle?`<div class="green"><span>Remise 2 paires</span><span>- ${f(t.bundle)}</span></div>`:""}${t.code?`<div class="green"><span>Code ${S.code}</span><span>- ${f(t.code)}</span></div>`:""}<div><span>Livraison</span><span>${t.ship?f(t.ship):"Offerte"}</span></div><div class="tot"><span>Total</span><span>${f(t.total)}</span></div></div>`}
function cart(){const t=totals();if(!S.cart.length)return`<div class="screen"><div class="wrap"><h1>Mon panier</h1><p class="mut">Ton panier est vide.</p><button class="btn" onclick="go('home')">Voir la boutique</button></div></div>`;
const inCart=new Set(S.cart.map(l=>l.id));
const shoeUpsells=SN.filter(p=>!inCart.has(p.id)).slice(0,4);
const watchUpsells=WA.filter(p=>!inCart.has(p.id)).slice(0,3);
const upsellRow=(items)=>`<div class="upsell-track">${items.map(card).join("")}</div>`;
return`<div class="screen"><div class="wrap"><h1>Mon panier</h1>
${S.cart.map((l,i)=>{const p=get(l.id),v=p.v[l.vi];return`<div class="line"><div class="th" style="${bg(v)}">${shoe(v)}</div><div class="t"><b>${p.n}</b><div class="mut">${lineText(l,v)}</div>${f(linePrice(l)*l.q)}<br><button class="rm" onclick="removeLine(${i})">${ic("trash")} Retirer</button></div><div class="qty"><button aria-label="Moins" onclick="qty(${i},-1)">−</button>${l.q}<button aria-label="Plus" onclick="qty(${i},1)">+</button></div></div>`}).join("")}
${shoeUpsells.length?`<section class="cart-upsell"><div class="h3">Tu pourrais aussi aimer</div><p class="mut">Découvre d'autres paires qui pourraient te plaire.</p>${upsellRow(shoeUpsells)}</section>`:""}
${watchUpsells.length?`<section class="cart-upsell"><div class="h3">Ajoute une touche en plus</div><p class="mut">Complète ton style avec nos montres.</p>${upsellRow(watchUpsells)}</section>`:""}
${couponBox()}${summary()}<button class="btn" onclick="S.step=1;go('checkout')">Passer au paiement</button></div></div>`}
const opt=(on,a,b,act)=>`<button class="opt glass ${on?"on":""}" onclick="${act}"><span>${a}</span><b>${b}</b></button>`;
function momo(){const m=S.pendingMtn;if(!m)return '<p class="mut">Les coordonnées MTN apparaîtront après la création de la commande.</p>';const number=String(m.recipient_number||"");return `<div class="momo"><div class="lg">MTN Mobile Money</div><div class="num">${esc(number)}</div><small>${esc(m.recipient_name||"")}</small><small style="margin-top:8px">Montant à envoyer : <b>${f(m.total)}</b></small><button class="copy" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(number)}').catch(()=>{});this.textContent='Numéro copié'">Copier le numéro</button></div><p style="font-size:12px;margin-bottom:8px">Après le transfert, envoie la capture d'écran et la référence si disponible. Le paiement restera en attente jusqu'à vérification de la transaction par Sweety.</p><label class="up">${S.proof?esc(S.proof):ic("camera")+" Ajouter la capture d’écran"}<input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="proof(this)"></label><input class="field" id="ref" placeholder="Référence de la transaction" value="${esc(S.ref)}" oninput="S.ref=this.value">`}
function proof(input){const file=input.files&&input.files[0];if(!file)return;if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024){S.msg="Image JPG, PNG ou WEBP de 5 Mo maximum.";draw();return}S.proofFile=file;S.proof=file.name;S.msg="";draw()}
function checkout(){
if(S.done)return `<div class="screen"><div class="wrap" style="text-align:center;padding-top:40px"><div class="okico">${ic("check")}</div><h1>Merci ${esc(S.done.nom)} !</h1><p style="margin:12px 0">Commande <b>${esc(S.done.order_number||"")}</b> · ${f(S.done.total)}</p><p class="mut">${S.done.payment_status==="pending_verification"?"Ton paiement MTN attend la vérification.":"Ta commande est enregistrée."}</p><button class="btn" onclick="S.done=null;go('accueil')">Retour à l’accueil</button></div></div>`;
if(!S.cart.length)return cart();
const inp=(k,ph,type)=>`<input class="field ${S.bad==k?"bad":""}" type="${type}" placeholder="${ph}" value="${esc(S.form[k])}" oninput="S.form.${k}=this.value">`;
const zone=SHIP[S.ship];
return `<div class="screen"><div class="wrap"><h1>Paiement</h1><div class="steps">${["Coordonnées","Livraison","Paiement"].map((s,i)=>`<span class="${i<S.step?"on":""}">${s}</span>`).join("")}</div>
${S.step===1?inp("nom","Nom complet","text")+inp("tel","Téléphone","tel"):S.step===2?SHIP.map((z,i)=>opt(S.ship===i,z.name,z.fee===0?"Gratuit":f(z.fee),`set({ship:${i},msg:""})`)).join("")+(zone&&!zone.is_pickup?inp("adr","Quartier et repère","text"):""):(S.pendingMtn?`<div class="opt glass on"><span>MTN Mobile Money</span><b>${esc(S.pendingMtn.order_number)}</b></div>`:PAY.map((p,i)=>opt(S.pay===i,p,S.pay===i?ic("check"):"",`set({pay:${i},msg:"",pendingMtn:null,proofFile:null,proof:"",ref:""})`)).join(""))+(S.pay===0?momo():"")+'<div class="soon">'+ic("lock")+' Les paiements en ligne seront bientôt disponibles.</div>'+summary()}
<div class="${String(S.msg).startsWith("Commande ")?"ok":"err"}" role="alert">${S.msg}</div><button class="btn" onclick="next()" ${S.submitting?"disabled":""}>${S.step<3?"Continuer":(S.pay===0?(S.pendingMtn?"Envoyer la preuve MTN":"Créer la commande et afficher les coordonnées MTN"):"Confirmer la commande")}</button><button class="btn" style="background:none;color:var(--ink)" onclick="S.step>1?set({step:S.step-1,msg:''}):go('cart')"${S.pendingMtn?"disabled":""}>Retour</button></div></div>`
}
async function next(){
if(S.submitting)return;
const F=S.form,zone=SHIP[S.ship];
if(S.step===1&&(!F.nom.trim()||F.tel.replace(/[^0-9]/g,"").length<8))return set({bad:F.nom.trim()?"tel":"nom",msg:"Indique ton nom et un numéro valide."});
if(S.step===2&&(!zone||(!zone.is_pickup&&!F.adr.trim())))return set({bad:"adr",msg:"Choisis une zone et indique ton quartier."});
if(S.step<3){set({step:S.step+1,msg:"",bad:""});return scrollTo(0,0)}
if(!BACKEND||!zone)return set({msg:"Le service de commande n’est pas disponible."});
const customer={name:F.nom.trim(),phone:F.tel.trim(),city:(S.profile?.city||"Cotonou"),district:zone.is_pickup?"Retrait sur place":F.adr.trim(),address:zone.is_pickup?"Retrait sur place":F.adr.trim()};
if(S.pay===0&&S.pendingMtn&&!S.proofFile&&!S.ref.trim())return set({bad:"ref",msg:"Ajoute une capture ou une référence de transaction."});
S.submitting=true;try{let result;if(S.pay===0){if(!S.pendingMtn){result=await BACKEND.createOrder({customer,zoneId:zone.id,items:S.cart,paymentMethod:"mtn",code:S.code});S.pendingMtn=result;S.submitting=false;S.msg="Commande "+result.order_number+" créée. Effectue le transfert puis envoie la preuve.";draw();return}result=await BACKEND.submitMtnProof({orderNumber:S.pendingMtn.order_number,paymentToken:S.pendingMtn.payment_token,proofFile:S.proofFile,transactionRef:S.ref.trim()});result={...S.pendingMtn,...result}}else{result=await BACKEND.createOrder({customer,zoneId:zone.id,items:S.cart,paymentMethod:"cash",code:S.code})}
S.submitting=false;S.done={nom:F.nom,total:Number(result.total||S.pendingMtn?.total||totals().total),order_number:result.order_number,payment_status:result.payment_status};S.cart=[];S.extra={};S.code="";S.proof="";S.proofFile=null;S.ref="";S.pendingMtn=null;S.step=1;draw("in-r");scrollTo(0,0)
}catch(error){S.submitting=false;S.msg=error?.message||"La commande n’a pas pu être enregistrée.";draw()}}
// GOOGLE_ICON : chemin du fichier officiel fourni par Google.
const GOOGLE_ICON="";
function login(){return '<div class="screen"><iframe class="login-frame" src="login.html" title="Connexion et espace client" loading="eager"></iframe></div>'}
function account(){
if(!S.authUser)return '<div class="screen"><div class="wrap"><h1>Mon compte</h1><p class="mut">Vérification de ta session…</p><button class="btn" onclick="go(\'login\')">Se connecter</button></div></div>';
const email=esc(S.authUser.email||"Compte client"),p=S.profile||{};
const field=(key,label,placeholder,type="text",required=true)=>'<label for="profile-'+key+'">'+label+'</label><input id="profile-'+key+'" name="'+key+'" type="'+type+'" placeholder="'+placeholder+'" value="'+esc(p[key]||"")+'" '+(required?'required':'')+' autocomplete="'+({name:"name",phone:"tel",city:"address-level2",district:"address-level3",address:"street-address",landmark:"off"}[key]||"off")+'">';
return '<div class="screen"><div class="wrap" style="max-width:560px;padding-top:28px;padding-bottom:48px"><h1>Mon compte</h1><section class="account-card client-account glass" style="padding:24px;border-radius:24px;margin:18px 0"><span class="account-kicker">SWEETY BUSINESS · ESPACE CLIENT</span><h2 style="text-align:center;margin:12px 0 6px">Bienvenue chez Sweety</h2><p style="text-align:center;color:#777;overflow-wrap:anywhere">'+email+'</p><p style="text-align:center;font-size:13px;line-height:1.6">Enregistre tes coordonnées pour retrouver tes informations lors de tes prochaines commandes.</p></section><section class="client-account glass" style="padding:22px;border-radius:24px;margin:18px 0"><h2>Mes coordonnées</h2><form class="account-form" onsubmit="saveCustomerProfile(event)">'+field("name","Nom complet","Ex. Aïcha Soglo")+field("phone","Téléphone / WhatsApp","+229 01 00 00 00","tel")+field("city","Ville","Ex. Cotonou")+field("district","Quartier","Ex. Fidjrossè")+field("address","Adresse de livraison","Rue, maison, immeuble")+field("landmark","Repère / instructions","À côté de…","text",false)+'<p class="account-foot">Ces informations restent privées et sont accessibles uniquement depuis ton compte.</p><p class="ok" role="status">'+esc(S.profileMessage||"")+'</p><button class="btn" type="submit" '+(S.profileSaving||S.profileLoading?'disabled':'')+'>'+(S.profileSaving?"Enregistrement…":"Enregistrer mes coordonnées")+'</button></form></section><button class="btn" onclick="go(\'home\')">Continuer mes achats</button><button class="btn secondary" style="margin-top:10px" onclick="logout()">Se déconnecter</button></div></div>';
}
async function loadCustomerProfile(){
if(!S.authUser||!BACKEND?.getCustomerProfile)return;
S.profileLoading=true;
try{
const profile=await BACKEND.getCustomerProfile(S.authUser.id);
if(profile){S.profile={name:profile.name||"",phone:profile.phone||"",city:profile.city||"Cotonou",district:profile.district||"",address:profile.address||"",landmark:profile.landmark||""};S.form.nom=S.profile.name;S.form.tel=S.profile.phone;S.form.adr=[S.profile.district,S.profile.address,S.profile.landmark].filter(Boolean).join(", ");}
}catch(error){console.warn("Chargement du profil client impossible:",error);}
finally{S.profileLoading=false;if(S.v==="account")draw();}
}
async function saveCustomerProfile(event){
event?.preventDefault();
if(S.profileSaving||!BACKEND?.saveCustomerProfile)return;
const form=event.currentTarget,values={};
for(const key of ["name","phone","city","district","address","landmark"])values[key]=String(form.elements.namedItem(key)?.value||"").trim();
if(!values.name||values.phone.replace(/[^0-9]/g,"").length<8||!values.city||!values.district||!values.address){S.profileMessage="Complète ton nom, un numéro valide et ton adresse de livraison.";draw();return;}
S.profileSaving=true;S.profileMessage="";draw();
try{
S.profile=await BACKEND.saveCustomerProfile(S.authUser.id,values);
S.form.nom=S.profile.name;S.form.tel=S.profile.phone;S.form.adr=[S.profile.district,S.profile.address,S.profile.landmark].filter(Boolean).join(", ");
S.profileMessage="Tes coordonnées ont bien été enregistrées.";
}catch(error){S.profileMessage=error?.message||"Impossible d’enregistrer tes coordonnées.";}
finally{S.profileSaving=false;draw();}
}
async function logout(){
if(!BACKEND?.sb)return;
try{const {error}=await BACKEND.sb.auth.signOut();if(error)throw error;S.authUser=null;go("home");}
catch(error){S.msg=error?.message||"Déconnexion impossible.";draw();}
}
function popup(){if(!S.pop)return"";let h="";
if(S.pop=="welcome")h=`<h2>Bienvenue chez Sweety</h2><p>Découvre les articles actuellement disponibles.</p><button class="btn" onclick="S.pop=null;go('home')">J'en profite</button>`;
if(S.pop=="guide")h=`<h2>Guide des pointures</h2><p>Longueur du pied, à titre indicatif.</p><table>${[[39,"24,5"],[40,"25"],[41,"26"],[42,"26,5"],[43,"27,5"],[44,"28"],[45,"29"]].map(([a,b])=>`<tr><td>${a}</td><td>${b} cm</td></tr>`).join("")}</table>`;
if(S.pop.startsWith("pol")){const[t,x]=POL[+S.pop.slice(3)];h=`<h2>${t}</h2><div class="policy-copy">${x}</div>`}
if(S.pop=="added"){h=`<h2>Ajouté au panier</h2><p>Ton article a bien été ajouté au panier.</p>${isW(get(S.id))?"":watchUp()}<button class="btn" onclick="go('cart')">Voir le panier</button>`}
return`<div class="veil" onclick="if(event.target==this)set({pop:null})"><div class="pop" role="dialog" aria-modal="true">${h}<button class="btn" style="background:none;color:var(--ink)" onclick="set({pop:null})">Fermer</button></div></div>`}
const I={accueil:'<path d="M3 11 12 3l9 8M5 10v10h14V10"/>',home:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',favs:'<path d="M12 20S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 20 12 20Z"/>',cart:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>'};
const TABS=[["accueil","Accueil"],["home","Boutique"],["favs","Favoris"]];
$("#app").innerHTML=`<header class="hd"><button class="logo2 glass" onclick="go('accueil')">Sweety</button><span style="display:flex;gap:8px"><button class="acc glass" aria-label="Mon compte" onclick="go(S.authUser?'account':'login')"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/></svg></button><button class="bag glass" id="bag" aria-label="Panier" onclick="go('cart')"></button></span></header><main></main><div id="extra"></div><nav class="nav"><div class="slide"></div>${TABS.map(([k,t])=>`<button data-k="${k}" aria-label="${t}" onclick="go('${k}')"><svg viewBox="0 0 24 24">${I[k]}</svg></button>`).join("")}</nav><div id="pop"></div>`;
function draw(anim){const views={accueil:home,home:shop,favs,item,cart,checkout,login,account};let h="",buy="";try{h=views[S.v]?views[S.v]():'<div class="screen"><p class="mut">Page introuvable.</p><button class="btn" onclick="go(\'home\')">Retour</button></div>';}catch(error){console.error("Sweety storefront render error:",error);h='<div class="screen"><div class="wrap"><h1>Impossible d’afficher cette page</h1><p class="mut">Réessaie depuis le catalogue.</p><button class="btn" onclick="go(\'home\')">Retour au catalogue</button></div></div>'}
const i=h.indexOf('<div class="buy');if(i>-1){buy=h.slice(i);h=h.slice(0,i)}
$("main").innerHTML=h;$("main").className=anim||"";$("#extra").innerHTML=buy;
$("#bag").innerHTML=`<svg viewBox="0 0 24 24">${I.cart}</svg>${count()?`<i>${count()}</i>`:""}`;
const tab={accueil:0,home:1,item:1,favs:2}[S.v];$(".slide").style.opacity=tab==null?0:1;if(tab!=null)$(".slide").style.transform=`translateX(${tab*66}px)`;
document.querySelectorAll(".nav button").forEach((b,k)=>b.classList.toggle("on",k===tab));$(".nav").style.display=(S.v==="checkout"||!!S.pop)?"none":"flex";
const key=S.pop||"";if($("#pop").dataset.k!==key||key=="added"){$("#pop").innerHTML=popup();$("#pop").dataset.k=key}ring()}
let ang=0;
let productSwipeX=null;function productSwipeStart(e){if(e.target.closest("button"))return;productSwipeX=e.clientX}function productSwipeCancel(){productSwipeX=null}function productSwipeEnd(e){if(productSwipeX===null)return;const delta=e.clientX-productSwipeX;productSwipeX=null;if(Math.abs(delta)>45){e.preventDefault();changeProductImage(delta<0?1:-1)}}function changeProductImage(delta){const p=get(S.id);if(!p)return;if(isW(p)){const v=p.v[S.vi]||p.v[0],photos=[...new Set([v.img,...(p.images||[]),p.img].filter(Boolean))],next=Math.max(0,Math.min(photos.length-1,S.photo+delta));if(next!==S.photo)set({photo:next});return}if(p.v.length<2)return;const next=Math.max(0,Math.min(p.v.length-1,S.vi+delta));if(next!==S.vi)set({vi:next,size:null,msg:""})}function tilt(e,el){const t=el.querySelector(".stage");if(!e)return t.style.transform="";const r=el.getBoundingClientRect();t.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*36}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*20}deg)`}
function ring(){const b=document.querySelector(".ring-box");if(!b)return;const el=b.querySelector(".ring"),c=[...el.children];
const set=()=>c.forEach((k,i)=>{k.style.transform=`rotateY(${ang+i*360/c.length}deg) translateZ(${r}px)`});const r=Math.max(175,Math.round(85/Math.tan(Math.PI/c.length)));set();el.style.transform=`translateZ(-${r}px)`;
c.forEach(k=>{k.style.backfaceVisibility="hidden"});let x0=null,moved=0,last=0;
b.onpointerdown=e=>{x0=last=e.clientX;moved=0};
b.onpointermove=e=>{if(x0===null)return;ang+=(e.clientX-last)*.5;moved+=Math.abs(e.clientX-last);last=e.clientX;set()};
b.onpointerup=b.onpointercancel=e=>{const k=e.target.closest("[data-id]");const tap=e.type=="pointerup"&&moved<8;x0=null;if(tap&&k)go("item",k.dataset.id)}}
let BACKEND=null,STORE=null;
async function boot(){
const root=$("#app");
const main=$("main");
if(main)main.innerHTML='<div class="screen"><p class="mut">Chargement du catalogue Sweety…</p></div>';
try{
const mod=await import("../sweety-backend.js");
BACKEND=await mod.createSweetyBackend();
const {data:authData}=await BACKEND.sb.auth.getSession();
S.authUser=authData.session?.user||null;
if(S.authUser)await loadCustomerProfile();
BACKEND.sb.auth.onAuthStateChange(async (event,session)=>{
S.authUser=session?.user||null;
if(!S.authUser&&S.v==="account"){S.v="home";draw();}
else if(S.authUser){await loadCustomerProfile();if(S.v==="account")draw();}
});
if(new URLSearchParams(location.search).get("account")==="1"&&S.authUser){S.v="account";}
STORE=await BACKEND.loadStoreData();
P.push(...STORE.products.map(p=>({...p,n:esc(p.n),d:esc(p.d),c:p.v[0].c,bg:p.v[0].bg,v:p.v.map(v=>({...v,name:esc(v.name),n:esc(v.n)})),cat:/montre/i.test(p.k||"")?"Montre":(p.cat||"Sneakers")})));
SN.push(...P.filter(p=>!isW(p)));
WA.push(...P.filter(isW));
SHIP=STORE.zones.map(z=>({id:z.id,name:z.name,fee:Number(z.fee||0),is_pickup:Boolean(z.is_pickup)}));
if(!P.length)throw new Error("Aucun produit actif n\'est disponible.");
S.id=P[0].id;
S.uni=isW(P[0])?"Montres":"Sneakers";
draw();
}catch(err){root.innerHTML='<div class="screen"><div class="wrap"><h1>Catalogue temporairement indisponible</h1><p class="mut">'+esc(err?.message||"Impossible de joindre Supabase.")+'</p><button class="btn" onclick="location.reload()">Réessayer</button></div></div>';}
}

// Les actions sont appelées depuis les attributs onclick du HTML original.
// Les exposer explicitement évite qu'un changement de contexte de script les rende invisibles.
Object.assign(window, { go, set, fav, add, pick, removeLine, dots, pickCat, seeAll, toggleSup, supOpt, qty, next, draw, tilt, logout, saveCustomerProfile, revealScratch, apply });
window.addEventListener("message", async (event)=>{
const frame=document.querySelector("main iframe.login-frame");
if(event.origin!==window.location.origin||!frame||event.source!==frame.contentWindow||event.data?.type!=="sweety:auth-state"||event.data?.authenticated!==true)return;
if(!BACKEND?.sb)return;
try{const {data,error}=await BACKEND.sb.auth.getSession();if(error||!data.session?.user)return;S.authUser=data.session.user;await loadCustomerProfile();go("account");}
catch(error){console.error("Impossible de vérifier la session client:",error);}
});
boot();
