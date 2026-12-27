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

const P=[
{id:1,n:"Dune",k:"Low",cat:"Low",p:35000,d:"Une basse aux tons sable, facile à porter avec un jean ou un short."},
{id:2,n:"Onyx",k:"High",cat:"High",p:45000,d:"Une montante sombre et sobre, qui tient bien la cheville."},
{id:3,n:"Cacao",k:"Run",cat:"Running",p:40000,old:48000,d:"Une silhouette running souple, pensée pour marcher toute la journée."},
{id:4,n:"Crème",k:"90",cat:"Low",p:30000,d:"Une basse claire qui va avec presque toutes les tenues."},
{id:5,n:"Brique",k:"High",cat:"High",p:38000,old:45000,d:"Une montante couleur rouille pour donner du caractère à ta tenue."},
{id:6,n:"Olive",k:"Trail",cat:"Running",p:42000,d:"Un look outdoor aux tons olive, avec une semelle épaisse."}];
const COL=[["Sable",["#d9c3a0","#8a6a48","#f3ead9"],["#b59a7c","#5d4735"]],["Onyx",["#2a2725","#0e0d0c","#d8d0c4"],["#8d8279","#2e2825"]],["Cacao",["#7b4a30","#c99a6b","#efe2cf"],["#6d4a38","#24150e"]],["Crème",["#efe8da","#bfae93","#fffaf0"],["#a89078","#4c392b"]],["Brique",["#a8492c","#57220f","#eadcc6"],["#8a5a45","#2a120a"]],["Olive",["#6f7049","#38391f","#d9cfae"],["#77705a","#1f1c14"]]];
// Variantes : pour mettre vos photos, ajoutez img:"photo.jpg" à une variante.
const TONE=[["#9db5aa","#3f574d"],["#8b9794","#232b29"],["#5f8272","#14241e"],["#a7b5ad","#47554e"],["#6f9684","#1b332a"],["#77877a","#1c241e"]];COL.forEach((c,i)=>c[2]=TONE[i]);
P.forEach((p,i)=>{p.n+=" "+p.k;p.v=[0,1,3].map(o=>{const[name,c,bg]=COL[(i+o)%6];return{name,c,bg,cat:p.cat,n:p.n+" "+name}});Object.assign(p,p.v[0],{n:p.n})});
const STRAP=[["Cuir",0],["Acier",4000],["Silicone",0]],GRAV=2000;
[[101,"Heure Ambre",30000,[["Ambre",["#7b4a30","#3a2014","#f3ead9"]],["Ivoire",["#f3ead9","#8a6a48","#2a2118"]],["Noir",["#171412","#0e0c0b","#e8d9bd"]]]],
[102,"Heure Nuit",35000,[["Noir",["#171412","#0e0c0b","#e8d9bd"]],["Olive",["#5c5e3c","#2f3019","#efe8da"]],["Ambre",["#7b4a30","#3a2014","#f3ead9"]]]],
[103,"Heure Ivoire",28000,[["Ivoire",["#f3ead9","#bfae93","#2a2118"]],["Brique",["#a8492c","#57220f","#f3ead9"]],["Noir",["#171412","#0e0c0b","#e8d9bd"]]]]].forEach(([id,n,p,v])=>{const w={id,n,p,cat:"Montre",d:"Une montre au cadran épuré, pour finir ta tenue avec élégance."};w.v=v.map(([name,c])=>({name,c,bg:["#5f7d70","#101c17"],cat:"Montre",n:n+" "+name}));Object.assign(w,w.v[0],{n});P.push(w)});
const isW=p=>p.cat=="Montre",SN=P.filter(p=>!isW(p)),WA=P.filter(isW);
const linePrice=l=>get(l.id).p+(l.add||0);
const POL=[["Conditions générales de vente","[À remplacer] Qui vend, comment commander, prix et paiement."],["Conditions de livraison","[À remplacer] Zones, délais et frais de livraison."],["Retours et échanges","[À remplacer] Délai, état de l'article, remboursement ou échange."],["Politique de confidentialité","[À remplacer] Données collectées, usage, durée de conservation et contact."],["Mentions légales","[À remplacer] Nom de l'entreprise, numéro d'enregistrement, adresse."]];
// Coordonnées de paiement à remplacer. LOGO_MTN : chemin du fichier logo officiel.
const MOMO={num:"01 XX XX XX XX",nom:"[Nom du titulaire à remplacer]"},LOGO_MTN="";
const EX=[{k:"sock",i:"🧦",n:"Chaussettes (x3)",p:3000},{k:"kit",i:"🧴",n:"Kit de nettoyage",p:5000},{k:"lace",i:"🎗️",n:"Lacets de rechange",p:1500},{k:"gift",i:"🎁",n:"Emballage cadeau",p:2000}];
const CODES={SWEET10:{t:"-10 %",min:0,f:s=>s*.1},BIENVENUE:{t:"-2 000 FCFA dès 30 000",min:30000,f:()=>2000}};
const SHIP=[["Livraison Cotonou",1500],["Livraison Abomey-Calavi",2500],["Retrait sur place",0]],PAY=["MTN Mobile Money","Espèces à la réception"];
const f=n=>Math.round(n).toLocaleString("fr-FR")+" FCFA";
const bg=x=>`background:linear-gradient(160deg,${x.bg[0]},${x.bg[1]})`;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const get=id=>P.find(p=>p.id==id);
const S={v:"accueil",id:1,vi:0,size:null,ex:new Set(),uni:"Sneakers",strap:0,grav:"",proof:"",ref:"",filter:"Tout",q:"",sort:"0",one:false,fav:new Set(),cart:[],extra:{},code:"",msg:"",step:1,ship:0,pay:0,form:{nom:"",tel:"",adr:""},pop:null,done:null};
function totals(){const sum=(f)=>S.cart.filter(f).reduce((t,l)=>t+linePrice(l)*l.q,0),shoes=sum(l=>!isW(get(l.id))),watches=sum(l=>isW(get(l.id))),n=S.cart.reduce((t,l)=>t+(isW(get(l.id))?0:l.q),0),ex=EX.reduce((t,e)=>t+e.p*(S.extra[e.k]||0),0),sub=shoes+watches+ex,
bundle=n>=2?shoes*.1:0,c=CODES[S.code],code=c&&sub-bundle>=c.min?c.f(sub-bundle):0,net=sub-bundle-code,
ship=S.ship==2||net>=60000?0:SHIP[S.ship][1];return{n,sub,bundle,code,net,ship,total:net+ship}}
const count=()=>S.cart.reduce((t,l)=>t+l.q,0)+Object.values(S.extra).reduce((a,b)=>a+b,0);
const $=q=>document.querySelector(q);
const ORDER={accueil:0,home:1,favs:2,item:3,cart:4,checkout:5,login:6,admin:7};
function go(v,id){const d=ORDER[v]>=ORDER[S.v]?"in-r":"in-l";if(id){S.id=id;S.uni=isW(get(id))?"Montres":"Sneakers";S.strap=0;S.grav="";S.vi=0;S.size=null;S.ex=new Set()}S.v=v;S.pop=null;S.msg="";draw(d);scrollTo(0,0)}
function set(o){Object.assign(S,o);draw()}
function fav(id){S.fav.has(id)?S.fav.delete(id):S.fav.add(id);draw()}
const price=p=>`${f(p.p)}${p.old?`<s>${f(p.old)}</s>`:""}`;
const card=p=>`<div class="pc glass" onclick="go('item',${p.id})">${p.old?`<span class="off">-${Math.round((1-p.p/p.old)*100)} %</span>`:""}<span class="ph" style="${bg(p)}">${shoe(p)}</span><button class="heart" aria-label="Favori" onclick="event.stopPropagation();fav(${p.id})">${S.fav.has(p.id)?"♥":"♡"}</button><span class="tx"><b>${p.n}</b>${price(p)}</span><button class="plus" aria-label="Choisir">+</button></div>`;
function catalog(){const W=S.uni=="Montres";let l=(W?WA:SN).filter(p=>(W||S.filter=="Tout"||(S.filter=="Promos"?p.old:p.cat==S.filter))&&p.n.toLowerCase().includes(S.q.toLowerCase()));
if(S.sort!="0")l=[...l].sort((a,b)=>S.sort=="1"?a.p-b.p:b.p-a.p);
return`<div class="bar"><span>${l.length} modèle${l.length>1?"s":""}</span><span><button onclick="set({one:!S.one})">${S.one?"▦ Grille":"☰ Grand"}</button></span></div><div class="grid ${S.one?"one":""}">${l.map(card).join("")}</div>${l.length?"":'<p class="mut">Aucun modèle trouvé.</p>'}`}
function home(){const x=get(5);return`<div class="screen home" style="padding-bottom:0">
<div class="banner" onpointermove="tilt(event,this)" onpointerleave="tilt(null,this)"><div class="word">SWEETY</div><h1>Marche<br>avec style.</h1><div class="stage">${shoe(x)}<div class="floor"></div></div>
<div class="pane glass"><div><b>${x.n}</b><br>${price(x)}</div><button class="pill" onclick="go('item',5)">Découvrir</button></div></div>
<div class="tape"><span>${"2 PAIRES = -10 % ✦ CODE SWEET10 ✦ LIVRAISON OFFERTE DÈS 60 000 ✦ ".repeat(4)}</span></div>
<section class="sec"><div class="blob" style="right:-70px;top:-20px"></div><h2 style="position:relative">Catégories</h2><div class="tri" style="position:relative">${["Low","High","Running"].map((c,k)=>`<button class="glass" onclick="S.uni='Sneakers';S.filter='${c}';go('home')">${shoe(P[k])}${c}</button>`).join("")}</div></section>
<section class="sec"><h2>Nos univers</h2><div class="unis">${[["Sneakers",SN[0]],["Montres",WA[0]]].map(([u,p])=>`<button class="glass" onclick="S.uni='${u}';S.filter='Tout';S.q='';go('home')">${shoe(p)}${u} ›</button>`).join("")}</div><button class="ex glass" style="margin-top:10px" onclick="S.uni='Accessoires';go('home')"><em>🎁</em><span>Accessoires<small>Chaussettes, entretien, emballage</small></span><u>›</u></button></section>
<section class="sec"><h2>La collection en 3D</h2><p class="mut">Glisse pour faire tourner, touche pour ouvrir</p><div class="ring-box"><div class="blob" style="left:calc(50% - 95px);top:25px"></div><div class="ring">${SN.map(p=>`<button class="glass" data-id="${p.id}">${shoe(p)}<b>${p.n}</b><br>${f(p.p)}</button>`).join("")}</div></div></section>
<section class="sec"><h2>Promotions</h2><div class="scroll">${SN.filter(p=>p.old).concat(SN[5]).map(p=>`<button class="tile" style="${bg(p)}" onclick="go('item',${p.id})">${shoe(p)}<span class="glass"><b>${p.n}</b><br>${price(p)}</span></button>`).join("")}</div></section>
<section class="dark"><h2>Le temps a du style</h2><p style="font-size:13px;opacity:.7;margin-bottom:14px">Découvre nos montres</p><div class="scroll">${WA.map(p=>`<div style="flex:0 0 180px">${card(p)}</div>`).join("")}</div></section>
<section class="sec"><h2>Le look complet</h2><div class="look glass"><button onclick="go('item',1)">${shoe(SN[0])}${SN[0].n}<br>${f(SN[0].p)}</button><b style="font-size:24px">+</b><button onclick="go('item',101)">${shoe(WA[0])}${WA[0].n}<br>${f(WA[0].p)}</button></div></section>
<section class="sec"><h2>Inspirations</h2><p class="mut" style="margin-bottom:10px">Fais glisser pour voir les looks</p><div class="looks">${S.looks.map(lookCard).join("")}</div></section>
<section class="sec"><h2>Pourquoi Sweety</h2><div class="adv">${[["🚚","Livraison","Cotonou et Calavi"],["🏬","Retrait","Gratuit sur place"],["💳","Paiement","MoMo ou espèces"],["🎁","Cadeau","Emballage en option"]].map(([i,a,b])=>`<div class="glass"><em>${i}</em><b>${a}</b>${b}</div>`).join("")}</div></section>
<section class="sec"><h2>Questions fréquentes</h2>${[["Comment choisir ma pointure ?","Un guide est disponible sur chaque fiche sneakers."],["Comment payer ?","Par MTN Mobile Money ou en espèces à la réception."],["Puis-je échanger un article ?","[À remplacer par ta politique d'échange]"]].map(([q,a])=>`<details class="glass"><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
<section class="sec"><h2>Comment commander</h2>${[["Choisis ton article","Sneakers ou montre."],["Valide ta commande","Coordonnées et livraison."],["Reçois-la","À domicile ou en retrait."]].map(([a,b],k)=>`<div class="step glass"><u>${k+1}</u><div><b>${a}</b><br><span>${b}</span></div></div>`).join("")}</section>
<div class="end"><h2 style="font-weight:500">Trouve ta paire</h2><button class="pill" style="background:var(--cream);color:var(--ink);margin-top:14px" onclick="S.uni='Sneakers';S.filter='Tout';go('home')">Voir toute la boutique</button></div>${foot()}</div>`}
const exList=()=>EX.map(e=>exRow(e,!!S.extra[e.k],`ext('${e.k}',1)`,S.extra[e.k]?"× "+S.extra[e.k]+"  +":"+")).join("");
function shop(){const U=S.uni;return`<div class="screen" style="padding-bottom:0"><div class="wrap"><h1>La boutique</h1><div class="seg glass">${["Sneakers","Montres","Accessoires"].map(u=>`<button class="${U==u?"on":""}" onclick="set({uni:'${u}',q:''})">${u}</button>`).join("")}</div>
${U=="Accessoires"?exList():`<input class="search glass" placeholder="Rechercher un modèle" value="${esc(S.q)}" oninput="S.q=this.value;$('#list').innerHTML=catalog()">
${U=="Sneakers"?`<div class="promo"><b>2 paires = -10 %</b>Remise automatique sur les sneakers.<br><button onclick="apply('SWEET10')">Activer le code SWEET10</button></div><div class="chips">${["Tout","Promos","Low","High","Running"].map(c=>`<button class="chip ${S.filter==c?"on":""}" onclick="set({filter:'${c}'})">${c}</button>`).join("")}</div>`:""}
<div class="bar"><span>Trier</span><select aria-label="Trier" onchange="set({sort:this.value})">${["Sélection","Prix croissant","Prix décroissant"].map((t,i)=>`<option value="${i}" ${S.sort==i?"selected":""}>${t}</option>`).join("")}</select></div><div id="list">${catalog()}</div>`}</div>${foot()}</div>`}
const foot=()=>`<footer><b style="font-size:17px">Sweety</b><div class="fl">${["CGV","Livraison","Retours","Confidentialité","Mentions légales"].map((t,i)=>`<button onclick="set({pop:'pol${i}'})">${t}</button>`).join("")}</div><p>WhatsApp [numéro] · [e-mail]<br>[adresse], Cotonou · [horaires]</p><p style="opacity:.5">© 2026 Sweety</p></footer>`;
const watchUp=()=>{const w=WA.find(w=>!S.cart.some(l=>l.id==w.id));return w?`<button class="ex glass" onclick="go('item',${w.id})"><span style="flex:none;width:76px;border-radius:16px;${bg(w)}">${shoe(w)}</span><span>${w.n}<small>${f(w.p)}</small></span><u>›</u></button>`:""};
function watch(){const p=get(S.id),v=p.v[S.vi];return`<div class="screen"><div class="gal" style="background:radial-gradient(80% 60% at 50% 45%,#2c6b54,#0c1a15);height:400px" onpointermove="tilt(event,this)" onpointerleave="tilt(null,this)"><button class="rnd" style="left:14px" aria-label="Retour" onclick="go('home')">‹</button><button class="rnd" style="right:14px" aria-label="Favori" onclick="fav(${p.id})">${S.fav.has(p.id)?"♥":"♡"}</button><div class="stage">${shoe(v)}</div></div>
<div class="wrap" style="padding-bottom:60px"><h1 style="margin-top:18px">${p.n}</h1><div style="font-size:18px">${f(p.p)}</div>
<div class="h3">Cadran : ${v.name}</div><div class="vars">${p.v.map((w,i)=>`<button class="glass ${S.vi==i?"on":""}" onclick="set({vi:${i}})"><span style="${bg(w)}">${shoe(w)}</span>${w.name}</button>`).join("")}</div>
<div class="h3">Bracelet</div>${STRAP.map(([n,x],i)=>opt(S.strap==i,n,x?"+ "+f(x):"Inclus",`set({strap:${i}})`)).join("")}
<div class="err" role="alert">${S.msg}</div><div class="h3">Gravure au dos (+ ${f(GRAV)})</div><input class="field" maxlength="20" placeholder="Prénom, date… (facultatif)" value="${esc(S.grav)}" oninput="S.grav=this.value;$('#tot').textContent=f(unit(get(S.id)))">
<div class="h3">Caractéristiques</div><table><tr><td>Boîtier</td><td>[à préciser]</td></tr><tr><td>Mouvement</td><td>[à préciser]</td></tr><tr><td>Étanchéité</td><td>[à préciser]</td></tr><tr><td>Garantie</td><td>[à préciser]</td></tr></table>
<p style="font-size:13px;line-height:1.6">${p.d}</p>
<div class="h3">Autres montres</div><div class="grid">${WA.filter(w=>w.id!=p.id).map(card).join("")}</div>
<div class="h3">Complète avec une paire</div><div class="grid">${SN.slice(0,2).map(card).join("")}</div></div></div>
<div class="buy glass"><div>Total<b id="tot">${f(unit(p))}</b></div><button class="pill" onclick="addWatch()">Ajouter au panier</button></div>`}
function addWatch(){const g=S.grav.trim(),l={id:S.id,vi:S.vi,size:"Bracelet "+STRAP[S.strap][0]+(g?" · Gravure « "+esc(g)+" »":""),add:STRAP[S.strap][1]+(g?GRAV:0),q:1},o=S.cart.find(o=>o.id==l.id&&o.vi==l.vi&&o.size==l.size);o?o.q++:S.cart.push(l);set({pop:"added"})}
function favs(){const l=P.filter(p=>S.fav.has(p.id));return`<div class="screen"><div class="wrap"><h1>Mes favoris</h1><div class="grid" style="margin-top:14px">${l.map(card).join("")}</div>${l.length?"":`<p class="mut">Touche ♡ sur une paire pour la garder ici.</p><button class="btn" onclick="go('home')">Voir la boutique</button>`}</div></div>`}
const exRow=(e,on,act,label)=>`<button class="ex glass ${on?"on":""}" onclick="${act}"><em>${e.i}</em><span>${e.n}<small>+ ${f(e.p)}</small></span><u>${label}</u></button>`;
const unit=p=>isW(p)?p.p+STRAP[S.strap][1]+(S.grav.trim()?GRAV:0):p.p+EX.filter(e=>S.ex.has(e.k)).reduce((t,e)=>t+e.p,0);
function item(){const p=get(S.id),v=p.v[S.vi];if(isW(p))return watch();return`<div class="screen"><div class="gal" style="${bg(v)}" onpointermove="tilt(event,this)" onpointerleave="tilt(null,this)"><button class="rnd" style="left:14px" aria-label="Retour" onclick="go('home')">‹</button><button class="rnd" style="right:14px" aria-label="Favori" onclick="fav(${p.id})">${S.fav.has(p.id)?"♥":"♡"}</button><div class="stage">${shoe(v)}</div></div>
<div class="wrap" style="padding-bottom:60px"><h1 style="margin-top:18px">${p.n}</h1><div style="font-size:18px">${price(p)}</div>
<div class="h3">Couleur : ${v.name}</div><div class="vars">${p.v.map((w,i)=>`<button class="glass ${S.vi==i?"on":""}" onclick="set({vi:${i}})"><span style="${bg(w)}">${shoe(w)}</span>${w.name}</button>`).join("")}</div>
<div class="h3">Pointure <button onclick="set({pop:'guide'})">Guide des pointures</button></div><div class="sizes">${[39,40,41,42,43,44,45].map(n=>`<button class="size ${S.size==n?"on":""}" onclick="set({size:${n},msg:''})">${n}</button>`).join("")}</div><div class="err" role="alert">${S.msg}</div>
<div class="h3">Description</div><p style="font-size:13px;line-height:1.6;margin-bottom:12px">${p.d}</p>
<details class="glass"><summary>Entretien</summary><p>Brosse douce, chiffon humide, séchage à l'ombre. Pas de machine.</p></details>
<details class="glass"><summary>Livraison et retrait</summary><p>Cotonou 1 500 FCFA, Abomey-Calavi 2 500 FCFA, retrait gratuit. Livraison offerte dès 60 000 FCFA.</p></details>
<div class="h3">Ajoute des suppléments</div>${EX.map(e=>exRow(e,S.ex.has(e.k),`S.ex.has('${e.k}')?S.ex.delete('${e.k}'):S.ex.add('${e.k}');draw()`,S.ex.has(e.k)?"✓":"+")).join("")}
<div class="promo"><b>Prends-en une 2e</b>-10 % sur tes sneakers dès 2 paires.</div>
<div class="h3">Ajoute une montre à ton look</div>${watchUp()}<div class="h3">Tu aimeras aussi</div><div class="grid">${SN.filter(q=>q.id!=p.id).sort((a,b)=>(b.cat==p.cat)-(a.cat==p.cat)).slice(0,2).map(card).join("")}</div></div></div>
<div class="buy glass"><div>Total<b>${f(unit(p))}</b></div><button class="pill" id="add" onclick="add()">Ajouter au panier</button></div>`}
function add(){if(!S.size){S.msg="Choisis d'abord ta pointure.";draw();return $(".sizes").scrollIntoView({block:"center",behavior:"smooth"})}
const l=S.cart.find(l=>l.id==S.id&&l.vi==S.vi&&l.size==S.size);l?l.q++:S.cart.push({id:S.id,vi:S.vi,size:S.size,q:1});S.ex.forEach(k=>S.extra[k]=(S.extra[k]||0)+1);S.ex=new Set();set({pop:"added"})}
function qty(i,d){S.msg="";S.cart[i].q+=d;if(S.cart[i].q<1)S.cart.splice(i,1);if(!S.cart.length)S.extra={};draw()}
function ext(k,d){S.extra[k]=Math.max(0,(S.extra[k]||0)+d);draw()}
function apply(c){c=c.trim().toUpperCase();const x=CODES[c];if(x){S.code=c;S.ok=totals().sub>=x.min;S.msg=totals().sub<x.min?`Code enregistré, valable dès ${f(x.min)}.`:`Code ${c} activé (${x.t}).`}else{S.ok=false;S.msg="Ce code n'existe pas."}draw()}
function summary(){const t=totals();return`<div class="sum glass"><div><span>Sous-total</span><span>${f(t.sub)}</span></div>${t.bundle?`<div class="green"><span>Remise 2 paires</span><span>- ${f(t.bundle)}</span></div>`:""}${t.code?`<div class="green"><span>Code ${S.code}</span><span>- ${f(t.code)}</span></div>`:""}<div><span>Livraison</span><span>${t.ship?f(t.ship):"Offerte"}</span></div><div class="tot"><span>Total</span><span>${f(t.total)}</span></div></div>`}
function cart(){const t=totals();if(!S.cart.length)return`<div class="screen"><div class="wrap"><h1>Mon panier</h1><p class="mut">Ton panier est vide.</p><button class="btn" onclick="go('home')">Voir la boutique</button></div></div>`;
const up=SN.find(p=>!S.cart.some(l=>l.id==p.id));
return`<div class="screen"><div class="wrap"><h1>Mon panier</h1><p style="font-size:12px;margin-top:8px">${t.net>=60000?"Livraison offerte ✓":`Encore ${f(60000-t.net)} pour la livraison offerte`}</p><div class="meter"><i style="width:${Math.min(100,t.net/600)}%"></i></div>
${S.cart.map((l,i)=>{const p=get(l.id),v=p.v[l.vi];return`<div class="line"><div class="th" style="${bg(v)}">${shoe(v)}</div><div class="t"><b>${p.n}</b><div class="mut">${v.name} · ${l.size}</div>${f(linePrice(l)*l.q)}</div><div class="qty"><button aria-label="Moins" onclick="qty(${i},-1)">−</button>${l.q}<button aria-label="Plus" onclick="qty(${i},1)">+</button></div></div>`}).join("")}
${up?`<div class="h3">${t.n<2?"Ajoute une 2e paire : -10 %":"Une autre paire ?"}</div><button class="ex glass" onclick="go('item',${up.id})"><span style="flex:none;width:76px;border-radius:16px;${bg(up)}">${shoe(up)}</span><span>${up.n}<small>${f(up.p)}</small></span><u>›</u></button>`:""}
<div class="h3">Complète avec une montre</div>${watchUp()}<div class="h3">Suppléments</div>${EX.map(e=>{const q=S.extra[e.k]||0;return q?`<div class="ex glass on"><em>${e.i}</em><span>${e.n}<small>${f(e.p*q)}</small></span><div class="qty"><button onclick="ext('${e.k}',-1)">−</button>${q}<button onclick="ext('${e.k}',1)">+</button></div></div>`:exRow(e,false,`ext('${e.k}',1)`,"+")}).join("")}
<div class="h3">Code de réduction</div><div class="code"><input class="field" id="code" placeholder="SWEET10" value="${S.code}"><button class="pill" onclick="apply($('#code').value)">Appliquer</button></div><div class="${S.ok?"ok":"err"}" role="alert">${S.msg}</div>${summary()}<button class="btn" onclick="S.step=1;go('checkout')">Passer au paiement</button></div></div>`}
const opt=(on,a,b,act)=>`<button class="opt glass ${on?"on":""}" onclick="${act}"><span>${a}</span><b>${b}</b></button>`;
function momo(){return`<div class="momo"><div class="lg">${LOGO_MTN?`<img src="${LOGO_MTN}" alt="">`:""}MTN Mobile Money</div><div class="num">${MOMO.num}</div><small>${MOMO.nom}</small><small style="margin-top:8px">Montant à envoyer : <b>${f(totals().total)}</b></small><button class="copy" onclick="navigator.clipboard&&navigator.clipboard.writeText(MOMO.num).catch(()=>{});this.textContent='Numéro copié'">Copier le numéro</button></div>
<p style="font-size:12px;margin-bottom:8px">Après le transfert, ajoute la capture <b>ou</b> la référence (au moins une).</p>
<label class="up">${S.proof?`<img src="${S.proof}" alt="Capture ajoutée">Changer la capture`:"📷 Ajouter la capture d'écran"}<input type="file" accept="image/*" hidden onchange="proof(this)"></label>
<input class="field ${S.bad=="ref"?"bad":""}" id="ref" placeholder="Référence de la transaction" value="${esc(S.ref)}" oninput="S.ref=this.value">`}
function proof(i){const x=i.files[0];if(!x||!x.type.startsWith("image/"))return;const rd=new FileReader();rd.onload=()=>set({proof:rd.result,msg:""});rd.readAsDataURL(x)}
function checkout(){if(S.done)return`<div class="screen"><div class="wrap" style="text-align:center;padding-top:40px"><div style="font-size:60px">✅</div><h1>Merci ${esc(S.done.nom)} !</h1><p style="margin:12px 0">Commande simulée de <b>${f(S.done.total)}</b>.</p><p class="mut">Ceci est une démonstration : rien n'a été envoyé ni débité.</p><button class="btn" onclick="S.done=null;go('accueil')">Retour à l'accueil</button></div></div>`;
if(!S.cart.length)return cart();
const inp=(k,ph,type)=>`<input class="field ${S.bad==k?"bad":""}" type="${type}" placeholder="${ph}" value="${esc(S.form[k])}" oninput="S.form.${k}=this.value">`;
return`<div class="screen"><div class="wrap"><h1>Paiement</h1><div class="steps">${["Coordonnées","Livraison","Paiement"].map((s,i)=>`<span class="${i<S.step?"on":""}">${s}</span>`).join("")}</div>
${S.step==1?inp("nom","Nom complet","text")+inp("tel","Téléphone","tel"):S.step==2?SHIP.map(([a,b],i)=>opt(S.ship==i,a,i==2||totals().net>=60000?"Gratuit":f(b),`set({ship:${i},msg:''})`)).join("")+(S.ship<2?inp("adr","Quartier et repère","text"):""):PAY.map((a,i)=>opt(S.pay==i,a,S.pay==i?"✓":"",`set({pay:${i},msg:''})`)).join("")+(S.pay==0?momo():"")+'<div class="soon">🔒 Les paiements en ligne seront bientôt disponibles.</div>'+summary()+'<p class="mut">Démonstration : aucun paiement réel.</p>'}
<div class="err">${S.msg}</div><button class="btn" onclick="next()">${S.step<3?"Continuer":"Confirmer la commande"}</button><button class="btn" style="background:none;color:var(--ink)" onclick="S.step>1?set({step:S.step-1,msg:''}):go('cart')">Retour</button></div></div>`}
function next(){const F=S.form;if(S.step==1&&(!F.nom.trim()||F.tel.replace(/\D/g,"").length<8))return set({bad:F.nom.trim()?"tel":"nom",msg:"Indique ton nom et un numéro valide."});if(S.step==2&&S.ship<2&&!F.adr.trim())return set({bad:"adr",msg:"Indique ton quartier."});
if(S.step<3){set({step:S.step+1,msg:"",bad:""});return scrollTo(0,0)}if(S.pay==0&&!S.proof&&!S.ref.trim())return set({bad:"ref",msg:"Ajoute la capture d'écran ou la référence de la transaction."});
S.orders.unshift({num:"SW-"+(1003+S.orders.length-2),nom:F.nom,tel:F.tel,adr:S.ship<2?F.adr:"Retrait",items:S.cart.map(l=>l.q+" × "+get(l.id).n+" ("+get(l.id).v[l.vi].name+", "+l.size+")").concat(EX.filter(e=>S.extra[e.k]).map(e=>S.extra[e.k]+" × "+e.n)).join(", "),total:totals().total,pay:PAY[S.pay],proof:S.pay==0?S.proof:"",ref:S.pay==0?S.ref.trim():"",st:"Nouvelle"});
S.bad="";
S.done={nom:F.nom,total:totals().total};S.cart=[];S.extra={};S.code="";S.proof="";S.ref="";draw("in-r");scrollTo(0,0)}
// GOOGLE_ICON : chemin du fichier officiel fourni par Google.
const GOOGLE_ICON="";
function login(){return`<div class="screen"><div class="wrap login"><div class="orb">S</div><h1>${S.user?"Tu es connecté":"Bienvenue"}</h1><p class="mut">${S.user?"Connexion simulée, pour la démonstration.":"Connecte-toi pour retrouver tes commandes et favoris."}</p>${S.user?`<button class="btn" style="margin-top:26px" onclick="set({user:false})">Se déconnecter</button>`:`<button class="google" onclick="set({user:true})">${GOOGLE_ICON?`<img src="${GOOGLE_ICON}" alt="">`:"<i>G</i>"}Continuer avec Google</button><button class="btn" style="background:none;color:var(--ink)" onclick="go('accueil')">Continuer sans compte</button><p class="mut">Démonstration : aucune donnée Google n'est demandée.</p>`}<div class="h3" style="justify-content:center;margin-top:34px">Espace équipe (démo)</div><div class="acts" style="justify-content:center">${["Gérant","Employé"].map(x=>`<button onclick="S.role='${x}';S.tab='Commandes';go('admin')">Entrer comme ${x}</button>`).join("")}</div></div></div>`}
const ex=(num,pay,ref,st,items,total)=>({num,nom:"Client exemple",tel:"01 00 00 00 00",adr:"Adresse exemple",items,total,pay,ref,proof:"",st});
S.orders=[ex("SW-1002","MTN Mobile Money","REF-EXEMPLE","Nouvelle","1 × Onyx High (Onyx, 42)",46500),ex("SW-1001","Espèces à la réception","","Livrée","1 × Heure Nuit (Noir, Bracelet Cuir)",36500)];
S.team=[["Toi","Gérant"],["Employé exemple","Employé"]];S.tab="Commandes";S.role="";
const boss=()=>S.role=="Gérant",CUSTOM=new Set();
const step=(i,st)=>{S.orders[i].st=st;draw()};
function cancel(i){S.orders[i].st="Refusée";draw()}
function price2(id,v){if(boss()&&+v>0)get(id).p=+v;draw()}
function newCode(){if(!boss())return;const c=$("#nc").value.trim().toUpperCase(),n=+$("#np").value;if(!/^[A-Z0-9]{3,12}$/.test(c)||!(n>0&&n<=90)||CODES[c])return set({msg:"Code (3 à 12 lettres ou chiffres, inédit) et remise de 1 à 90 %.",ok:false});CODES[c]={t:"-"+n+" %",min:0,f:x=>x*n/100};CUSTOM.add(c);set({msg:""})}
function delCode(c){delete CODES[c];CUSTOM.delete(c);if(S.code==c)S.code="";draw()}
function member(){if(!boss())return;const n=$("#nm").value.trim();if(!n)return set({msg:"Indique le nom de l'employé.",ok:false});S.team.push([n,"Employé"]);set({msg:""})}
function orderCard(o,i){const c=o.st=="Livrée"?"g":o.st=="Refusée"?"r":"",momo=o.pay==PAY[0];
return`<div class="ad glass"><b>${o.num}</b> <span class="st ${c}">${o.st}</span><br>${esc(o.nom)} · ${esc(o.tel)}<br>${esc(o.adr)}<br>${o.items}<br><b>${f(o.total)}</b> · ${o.pay}${momo?`<br>Référence : ${o.ref?esc(o.ref):"non fournie"}${o.proof?`<img src="${o.proof}" alt="Preuve de paiement">`:"<br>Capture : non fournie"}`:""}
<div class="acts">${o.st=="Nouvelle"?`<button onclick="step(${i},'Confirmée')">${momo?"Valider le paiement":"Confirmer"}</button><button class="no" onclick="cancel(${i})">Refuser</button>`:o.st=="Confirmée"?`<button onclick="step(${i},'Livrée')">Marquer livrée</button>`:""}</div></div>`}
function admin(){if(!S.role)return login();const tabs=boss()?["Commandes","Produits","Inspirations","Promos","Équipe"]:["Commandes","Produits"],t=tabs.includes(S.tab)?S.tab:"Commandes";let h="";
if(t=="Commandes"){const sales=S.orders.filter(o=>o.st=="Confirmée"||o.st=="Livrée").reduce((a,o)=>a+o.total,0);
h=`<div class="kpi"><div class="glass">À traiter<b>${S.orders.filter(o=>o.st=="Nouvelle").length}</b></div><div class="glass">Commandes<b>${S.orders.length}</b></div>${boss()?`<div class="glass">Ventes validées<b>${Math.round(sales).toLocaleString("fr-FR")}</b></div>`:""}</div>`+S.orders.map(orderCard).join("")}
if(t=="Produits")h=P.map(p=>`<div class="ad glass"><b>${p.n}</b><br>${boss()?`Prix <input class="mini" type="number" min="1" value="${p.p}" onchange="price2(${p.id},this.value)">`:`Prix ${f(p.p)}`}</div>`).join("");
if(t=="Inspirations")h=lookAdmin();
if(t=="Promos")h=Object.entries(CODES).map(([c,x])=>`<div class="ad glass"><b>${c}</b> · ${x.t}${CUSTOM.has(c)?`<div class="acts"><button class="no" onclick="delCode('${c}')">Supprimer</button></div>`:""}</div>`).join("")+`<input class="field" id="nc" placeholder="Nouveau code"><input class="field" id="np" type="number" placeholder="Remise en %"><button class="btn" onclick="newCode()">Créer le code</button>`;
if(t=="Équipe")h=S.team.map(([n,role],i)=>`<div class="ad glass"><b>${esc(n)}</b> · ${role}${role=="Employé"?`<div class="acts"><button class="no" onclick="S.team.splice(${i},1);draw()">Retirer</button></div>`:""}</div>`).join("")+`<input class="field" id="nm" placeholder="Nom de l'employé"><button class="btn" onclick="member()">Ajouter un employé</button>`;
return`<div class="screen"><div class="wrap"><h1>Administration</h1><p class="mut">${S.role} · démonstration</p><div class="seg tabs glass">${tabs.map(x=>`<button class="${x==t?"on":""}" onclick="set({tab:'${x}',msg:''})">${x}</button>`).join("")}</div><div class="err" role="alert">${S.msg}</div>${h}<button class="btn" style="background:none;color:var(--ink)" onclick="S.role='';go('accueil')">Quitter l'administration</button></div></div>`}
S.looks=[["Chill","Pour tous les jours",SN[3],WA[2]],["Sortie","Pour le soir",SN[1],WA[1]],["Sport","Toujours en mouvement",SN[5],WA[0]]].map(([t,d,x,y])=>({t,d,pid:x.id,wid:y.id}));
S.newImg="";S.newT="";S.newPid=1;
function lookCard(l){const x=get(l.pid),y=l.wid&&get(l.wid),name=x.n+(y?" + "+y.n:"");
return`<article class="lk" style="${bg(x)}">${l.img?`<button class="full" aria-label="${x.n}" onclick="go('item',${x.id})">${shoe({img:l.img,n:l.t})}</button>`:""}<h3>${esc(l.t)}<small>${esc(l.d||"")}</small></h3>${l.img?"":`<button class="a" aria-label="${x.n}" onclick="go('item',${x.id})">${shoe(x)}</button>`}${y&&!l.img?`<button class="b glass" aria-label="${y.n}" onclick="go('item',${y.id})">${shoe(y)}</button>`:""}<div class="foot glass"><div><b>${name}</b><br>${f(x.p+(y?y.p:0))}</div><button class="pill" onclick="go('item',${x.id})">Voir</button></div></article>`}
function lookImg(i){const file=i.files[0];if(!file||!file.type.startsWith("image/"))return set({msg:"Choisis un fichier image."});const rd=new FileReader();rd.onload=()=>set({newImg:rd.result,msg:""});rd.readAsDataURL(file)}
function addLook(){if(!boss())return;if(!S.newImg)return set({msg:"Ajoute d'abord une image."});S.looks.unshift({t:S.newT.trim()||"Nouveau look",img:S.newImg,pid:+S.newPid});set({newImg:"",newT:"",msg:""})}
function delLook(i){if(boss()){S.looks.splice(i,1);draw()}}
function lookAdmin(){return`<label class="up">${S.newImg?`<img src="${S.newImg}" alt="Image choisie">Changer l'image`:"📷 Ajouter une image"}<input type="file" id="li" accept="image/*" hidden onchange="lookImg(this)"></label>
<input class="field" id="lt" placeholder="Titre (facultatif)" maxlength="24" value="${esc(S.newT)}" oninput="S.newT=this.value">
<div class="h3">Produit attaché</div><select class="field" id="lp" aria-label="Produit attaché" onchange="S.newPid=this.value">${P.map(p=>`<option value="${p.id}" ${S.newPid==p.id?"selected":""}>${p.n}</option>`).join("")}</select>
<button class="btn" onclick="addLook()">Publier dans Inspirations</button><div class="h3">En ligne (${S.looks.length})</div>${S.looks.map((l,i)=>`<div class="ex glass">${l.img?`<span style="flex:none;width:64px">${shoe({img:l.img,n:l.t})}</span>`:""}<span>${esc(l.t)}<small>${get(l.pid).n}</small></span><div class="acts" style="margin:0"><button class="no" onclick="delLook(${i})">Retirer</button></div></div>`).join("")}`}
function popup(){if(!S.pop)return"";let h="";
if(S.pop=="welcome")h=`<h2>Bienvenue chez Sweety 🎉</h2><p>-10 % sur ta commande avec le code <b>SWEET10</b>.</p><button class="btn" onclick="S.pop=null;apply('SWEET10')">J'en profite</button>`;
if(S.pop=="guide")h=`<h2>Guide des pointures</h2><p>Longueur du pied, à titre indicatif.</p><table>${[[39,"24,5"],[40,"25"],[41,"26"],[42,"26,5"],[43,"27,5"],[44,"28"],[45,"29"]].map(([a,b])=>`<tr><td>${a}</td><td>${b} cm</td></tr>`).join("")}</table>`;
if(S.pop.startsWith("pol")){const[t,x]=POL[+S.pop.slice(3)];h=`<h2>${t}</h2><p>${x}</p>`}
if(S.pop=="added"){const e=EX.find(e=>!S.extra[e.k]);h=`<h2>Ajouté au panier ✓</h2><p>${totals().n<2?"Une 2e paire te donne -10 % sur les sneakers.":"Ta remise 2 paires est activée."}</p>${isW(get(S.id))?"":watchUp()}${e?exRow(e,false,`ext('${e.k}',1)`,"+"):""}<button class="btn" onclick="go('cart')">Voir le panier</button>`}
return`<div class="veil" onclick="if(event.target==this)set({pop:null})"><div class="pop" role="dialog" aria-modal="true">${h}<button class="btn" style="background:none;color:var(--ink)" onclick="set({pop:null})">Fermer</button></div></div>`}
const I={accueil:'<path d="M3 11 12 3l9 8M5 10v10h14V10"/>',home:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',favs:'<path d="M12 20S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 20 12 20Z"/>',cart:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>'};
const TABS=[["accueil","Accueil"],["home","Boutique"],["favs","Favoris"]];
$("#app").innerHTML=`<header class="hd"><button class="logo2 glass" onclick="go('accueil')"><u>S</u>Sweety</button><span style="display:flex;gap:8px"><button class="acc glass" aria-label="Mon compte" onclick="go('login')"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/></svg></button><button class="bag glass" id="bag" aria-label="Panier" onclick="go('cart')"></button></span></header><main></main><div id="extra"></div><nav class="nav"><div class="slide"></div>${TABS.map(([k,t])=>`<button data-k="${k}" aria-label="${t}" onclick="go('${k}')"><svg viewBox="0 0 24 24">${I[k]}</svg></button>`).join("")}</nav><div id="pop"></div>`;
function draw(anim){const views={accueil:home,home:shop,favs,item,cart,checkout,login,admin};let h=views[S.v](),buy="";
const i=h.indexOf('<div class="buy');if(i>-1){buy=h.slice(i);h=h.slice(0,i)}
$("main").innerHTML=h;$("main").className=anim||"";$("#extra").innerHTML=buy;
$("#bag").innerHTML=`<svg viewBox="0 0 24 24">${I.cart}</svg>${count()?`<i>${count()}</i>`:""}`;
const tab={accueil:0,home:1,item:1,favs:2}[S.v];$(".slide").style.opacity=tab==null?0:1;if(tab!=null)$(".slide").style.transform=`translateX(${tab*66}px)`;
document.querySelectorAll(".nav button").forEach((b,k)=>b.classList.toggle("on",k===tab));$(".nav").style.display=S.v=="checkout"||S.v=="admin"?"none":"flex";
const key=S.pop||"";if($("#pop").dataset.k!==key||key=="added"){$("#pop").innerHTML=popup();$("#pop").dataset.k=key}ring()}
let ang=0;
function tilt(e,el){const t=el.querySelector(".stage");if(!e)return t.style.transform="";const r=el.getBoundingClientRect();t.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*36}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*20}deg)`}
function ring(){const b=document.querySelector(".ring-box");if(!b)return;const el=b.querySelector(".ring"),c=[...el.children];
const set=()=>c.forEach((k,i)=>{k.style.transform=`rotateY(${ang+i*60}deg) translateZ(175px)`});set();el.style.transform="translateZ(-175px)";
c.forEach(k=>{k.style.backfaceVisibility="hidden"});let x0=null,moved=0,last=0;
b.onpointerdown=e=>{x0=last=e.clientX;moved=0};
b.onpointermove=e=>{if(x0===null)return;ang+=(e.clientX-last)*.5;moved+=Math.abs(e.clientX-last);last=e.clientX;set()};
b.onpointerup=b.onpointercancel=e=>{const k=e.target.closest("[data-id]");const tap=e.type=="pointerup"&&moved<8;x0=null;if(tap&&k)go("item",+k.dataset.id)}}
draw();setTimeout(()=>{if(!S.pop&&S.v=="accueil")set({pop:"welcome"})},1800);
