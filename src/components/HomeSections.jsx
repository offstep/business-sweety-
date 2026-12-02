import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Img from './Img.jsx';
import ProductCard from './ProductCard.jsx';
import SmartLink from './SmartLink.jsx';
import { sb } from '../lib/supabase.js';
import { useAsync, must } from '../hooks/useAsync.js';
import { CARD_COLS, safe, toRoute } from '../lib/helpers.js';

const Title = ({ children }) => (children ? <h2 className="sec-title">{children}</h2> : null);
const Sec = ({ children, extra = '' }) => <section className={`float-section sw-home-section ${extra}`}>{children}</section>;
const Cta = ({ c }) => (c.button_label && toRoute(c.link_url) ? <SmartLink className="btn" to={c.link_url}>{c.button_label}</SmartLink> : null);

function Grid({ title, list, s, large, carousel }) {
  if (!list?.length) return null;
  return (
    <Sec extra={carousel ? 'sw-products-section' : ''}>
      <Title>{title}</Title>
      <div className={`pgrid${large ? ' pgrid--large' : ''}${carousel ? ' sw-product-carousel' : ''}`}>{list.map((p) => <ProductCard key={p.id} p={p} s={s || {}} large={large} />)}</div>
    </Sec>
  );
}

function Products({ x, s, def, filter, shuffle = false }) {
  const { data } = useAsync(async () => {
    let q = sb.from('products').select(CARD_COLS).eq('is_active', true);
    if (filter) q = filter(q);
    const list = await must(q.order('created_at', { ascending: false }).limit(shuffle ? 24 : 8));
    return shuffle ? [...list].sort(() => Math.random() - 0.5).slice(0, 8) : list;
  }, []);
  return <Grid title={x.title || def} list={data} s={s} large={x.config?.layout === 'large'} carousel={x.config?.layout === 'carousel'} />;
}

function Spotlight({ x, s }) {
  const id = x.config?.product_id;
  const { data } = useAsync(async () => id ? must(sb.from('products').select(CARD_COLS).eq('id', id).eq('is_active', true).maybeSingle()) : null, [id]);
  if (!data) return null;
  return <Sec extra="sw-spotlight">
    <div className="sw-spotlight-copy"><span className="sw-kicker">SÉLECTION SWEETY</span><Title>{x.title || 'Le coup de cœur'}</Title><p>Une pièce choisie pour compléter ton style.</p><Link className="btn" to={`/produits/${encodeURIComponent(data.slug)}`}>Découvrir le produit</Link></div>
    <div className="sw-spotlight-product"><ProductCard p={data} s={s || {}} large /></div>
  </Sec>;
}

function Slider({ x, ratio, products = [], onQuickAdd, onOpenProduct, editorial = false }) {
  const [drawerProduct, setDrawerProduct] = useState(null);
  const [openDrawerPanel, setOpenDrawerPanel] = useState('details');
  const imgs = (x.config?.images ?? []).filter((i) => safe(i.url));
  if (!imgs.length) return null;
  return (
    <Sec extra={editorial ? 'sw-image-slider sw-lookbook-section' : 'sw-image-slider'}>
      <Title>{x.title}</Title>
      {editorial && x.config?.text ? <p className="sw-lookbook-intro">{x.config.text}</p> : null}
      <div className="carousel">
        {imgs.map((i, n) => {
          const product = products.find(p => p.id === i.product_id);
          return <article className={'sw-gallery-card' + (product ? ' has-product' : '')} key={n}>
            {product ? <button type="button" className="sw-gallery-image" onClick={() => { setDrawerProduct({ product, image: i.url }); setOpenDrawerPanel('details'); }} aria-label={'Découvrir ' + product.name}><Img src={i.url} ratio={ratio} alt={i.alt || product.name} extra="float-img" /></button> : toRoute(i.link) ? <SmartLink to={i.link}><Img src={i.url} ratio={ratio} alt={i.alt ?? ''} extra="float-img" /></SmartLink> : <Img src={i.url} ratio={ratio} alt={i.alt ?? ''} extra="float-img" />}
            {product && <><div className="sw-gallery-product"><b>{product.name}</b><small>{Number(product.price || 0).toLocaleString('fr-FR')} FCFA</small></div><button type="button" className="sw-gallery-cart" onClick={() => onQuickAdd?.(product)} aria-label={'Ajouter ' + product.name + ' au panier'} title="Ajouter au panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L21 9H7"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg></button></>}
          </article>;
        })}
      </div>
      {drawerProduct && <div className="sw-lookbook-drawer-layer" role="presentation">
        <button type="button" className="sw-lookbook-drawer-backdrop" aria-label="Fermer le tiroir" onClick={() => setDrawerProduct(null)} />
        <aside className="sw-lookbook-drawer" role="dialog" aria-modal="true" aria-label={'Découvrir ' + drawerProduct.product.name}>
          <div className="sw-lookbook-drawer-grip" />
          <header className="sw-lookbook-drawer-head"><span>SWEETY SELECT · LE LOOKBOOK</span><button type="button" onClick={() => setDrawerProduct(null)} aria-label="Fermer">×</button></header>
          <div className="sw-lookbook-drawer-visual"><Img src={drawerProduct.image} ratio="img-frame--wide" alt={drawerProduct.product.name} /></div>
          <div className="sw-lookbook-drawer-body"><small className="sw-lookbook-drawer-kicker">LA SÉLECTION SWEETY</small><h2>{drawerProduct.product.name}</h2><strong>{Number(drawerProduct.product.price || 0).toLocaleString('fr-FR')} FCFA</strong>
            <p className="sw-lookbook-drawer-lead">Une silhouette qui affirme ton style. Explore les détails de cette sélection et trouve la paire qui te ressemble.</p>
            <div className="sw-lookbook-drawer-accordions">
              <section className={openDrawerPanel==='details'?'is-open':''}><button type="button" onClick={() => setOpenDrawerPanel(openDrawerPanel==='details'?'': 'details')}>Le modèle <span>{openDrawerPanel==='details'?'−':'+'}</span></button>{openDrawerPanel==='details'&&<p>{drawerProduct.product.description || 'Une paire sélectionnée avec soin par SWEETY. Un modèle à découvrir dans ses moindres détails.'}</p>}</section>
              <section className={openDrawerPanel==='sizes'?'is-open':''}><button type="button" onClick={() => setOpenDrawerPanel(openDrawerPanel==='sizes'?'':'sizes')}>Couleurs & pointures <span>{openDrawerPanel==='sizes'?'−':'+'}</span></button>{openDrawerPanel==='sizes'&&<div className="sw-lookbook-drawer-options">{(drawerProduct.product.option_types||[]).map(t=><div key={t.id}><b>{t.name}</b><span>{(t.option_values||[]).map(v=>v.label).join(' · ') || 'À confirmer en boutique'}</span></div>)}</div>}</section>
              <section className={openDrawerPanel==='service'?'is-open':''}><button type="button" onClick={() => setOpenDrawerPanel(openDrawerPanel==='service'?'':'service')}>L’expérience SWEETY <span>{openDrawerPanel==='service'?'−':'+'}</span></button>{openDrawerPanel==='service'&&<p>Conseils personnalisés, commande simple et accompagnement pour choisir la bonne pointure. Les modalités de livraison sont précisées lors de la commande.</p>}</section>
            </div>
            <div className="sw-lookbook-drawer-actions"><button type="button" className="sw-lookbook-drawer-secondary" onClick={() => { onQuickAdd?.(drawerProduct.product); setDrawerProduct(null); }}>Ajouter au panier</button><button type="button" className="sw-lookbook-drawer-primary" onClick={() => { const p=drawerProduct.product; setDrawerProduct(null); onOpenProduct?.(p); }}>Voir la fiche produit <span>↗</span></button></div>
          </div>
        </aside>
      </div>}
    </Sec>
  );
}

function Hero({ x }) {
  const c = x.config ?? {};
  if (!safe(c.image_url)) {
    return <section className="sw-home-hero sw-home-hero--plain">
      <div><span className="sw-kicker">SWEETY BUSINESS</span>{c.title && <h1>{c.title}</h1>}{c.subtitle && <p>{c.subtitle}</p>}<Cta c={c} /></div>
    </section>;
  }
  return (
    <section className="sw-home-hero">
      <Img src={c.image_url} ratio="sw-hero-frame" alt={c.title ?? ''} eager />
      <div className="sw-home-hero-copy"><span className="sw-kicker">SWEETY BUSINESS</span>{c.title && <h1>{c.title}</h1>}{c.subtitle && <p>{c.subtitle}</p>}<Cta c={c} /></div>
    </section>
  );
}

function Pill({ x }) {
  const c = x.config ?? {};
  const t = c.title || c.text;
  if (!t) return null;
  return <Sec extra="sw-pill-section">{toRoute(c.link_url) ? <SmartLink className="sw-pill" to={c.link_url}>{t}<span>Découvrir ↗</span></SmartLink> : <div className="sw-pill">{t}</div>}</Sec>;
}

function Categories({ x }) {
  const { data } = useAsync(() => must(sb.from('categories').select('id, name, slug, image_url').eq('is_active', true).order('position').order('name')), []);
  if (!data?.length) return null;
  const href = (k) => `/categories/${encodeURIComponent(k.slug)}`;
  return <Sec extra="sw-categories-section">
    <Title>{x.title || 'Explorer les catégories'}</Title>
    {x.config?.style === 'chips' ? <div className="chips">{data.map((k) => <Link key={k.id} className="chip-link" to={href(k)}>{k.name}</Link>)}</div> :
      <div className="sw-category-grid">{data.map((k) => <Link key={k.id} className="sw-category-card" to={href(k)}><Img src={k.image_url} ratio="img-frame--square" alt={k.name} extra="float-img" /><strong>{k.name}</strong><span>Explorer <b>↗</b></span></Link>)}</div>}
  </Sec>;
}

function Promotions({ x }) {
  const { data } = useAsync(() => must(sb.from('promotions').select('id, name, type, threshold, threshold_kind, discount_percent').eq('is_active', true)), []);
  if (!data?.length) return null;
  return <Sec extra="sw-promotions-section">
    <Title>{x.title || 'Les offres du moment'}</Title>
    <div className="sw-promo-grid">{data.map((p) => <article key={p.id} className="sw-promo-card"><span>OFFRE SWEETY</span><strong>{p.name}</strong><small>Ajoute tes articles au panier pour profiter de cette offre si ses conditions sont remplies.</small><Link to="/catalogue">Voir le catalogue ↗</Link></article>)}</div>
  </Sec>;
}

function PartnerAds({ x }) {
  const { data } = useAsync(() => must(sb.from('ads').select('id, business_name, title, description, image_url, cta_label, link_url').eq('is_active', true)), []);
  if (!data?.length) return null;
  return <Sec extra="sw-partners-section">
    <Title>{x.title || 'Nos partenaires'}</Title>
    <div className="sw-partner-grid">{data.map((a) => <article key={a.id} className="sw-partner-card">
      <small>PARTENAIRE · {a.business_name}</small><Img src={a.image_url} ratio="img-frame--wide" alt={a.title} />
      <div><strong>{a.title}</strong><p>{a.description}</p>{a.cta_label && toRoute(a.link_url) && <SmartLink className="btn btn--ghost" to={a.link_url} target="_blank" rel="noopener sponsored">{a.cta_label}</SmartLink>}</div>
    </article>)}</div>
  </Sec>;
}

function TextImage({ x }) {
  const c = x.config ?? {};
  if (!safe(c.image_url) && !c.text && !c.title) return null;
  return <Sec extra="sw-text-image">
    {safe(c.image_url) && <Img src={c.image_url} ratio="img-frame--wide" extra="float-img" alt={c.title ?? ''} />}
    <div>{c.title && <h2 className="sec-title">{c.title}</h2>}<p>{c.text}</p><Cta c={c} /></div>
  </Sec>;
}

function Marquee({ x }) {
  const lines = String(x.config?.text || '').split('\n').map(v => v.trim()).filter(Boolean);
  if (!lines.length) return null;
  return <div className="sw-marquee" aria-label={lines.join(' · ')}><div>{[...lines, ...lines].map((line, i) => <span key={i}>{line}<i>✦</i></span>)}</div></div>;
}

function Features({ x }) {
  const items = String(x.config?.text || '').split('\n').map(line => line.split('|').map(v => v.trim())).filter(v => v[0]);
  if (!items.length) return null;
  return <Sec extra="sw-features-section"><Title>{x.title || 'Pourquoi choisir Sweety ?'}</Title><div className="sw-features-grid">{items.map(([title, desc], i) => <article key={i}><span>{['01','02','03','04'][i % 4]}</span><strong>{title}</strong>{desc && <p>{desc}</p>}</article>)}</div></Sec>;
}

function Countdown({ x }) {
  const end = x.config?.ends_at ? new Date(x.config.ends_at).getTime() : 0;
  const [left, setLeft] = useState(Math.max(0, end - Date.now()));
  useEffect(() => { if (!end) return; const id = setInterval(() => setLeft(Math.max(0, end - Date.now())), 1000); return () => clearInterval(id); }, [end]);
  if (!end || left <= 0) return null;
  const days = Math.floor(left / 86400000), hours = Math.floor(left % 86400000 / 3600000), mins = Math.floor(left % 3600000 / 60000), secs = Math.floor(left % 60000 / 1000);
  return <Sec extra="sw-countdown-section"><div><span className="sw-kicker">TEMPS LIMITÉ</span><Title>{x.title || x.config?.title || 'Offre spéciale'}</Title><p>{x.config?.subtitle}</p><Cta c={x.config || {}} /></div><div className="sw-countdown">{[[days,'JOURS'],[hours,'HEURES'],[mins,'MIN'],[secs,'SEC']].map(([n,l]) => <span key={l}><b>{String(n).padStart(2,'0')}</b><small>{l}</small></span>)}</div></Sec>;
}

function Collage({ x }) {
  const imgs = (x.config?.images || []).filter(i => safe(i.url));
  if (!imgs.length) return null;
  return <Sec extra="sw-collage-section"><Title>{x.title}</Title><div className="sw-collage">{imgs.slice(0,4).map((im,i)=><div key={i}><Img src={im.url} ratio="img-frame--wide" alt={im.alt || ''}/></div>)}</div></Sec>;
}

function RichText({ x }) {
  const c=x.config||{};
  return <Sec extra="sw-rich-text"><span className="sw-kicker">{c.eyebrow||'L’UNIVERS SWEETY'}</span><Title>{x.title||c.title||'Le style commence ici.'}</Title>{c.text&&<p>{c.text}</p>}<Cta c={c}/></Sec>;
}
function MultiColumn({ x }) {
  const items=String(x.config?.text||'').split('\n').map(v=>v.split('|').map(t=>t.trim())).filter(v=>v[0]);
  if(!items.length)return null;
  return <Sec extra="sw-multicolumn"><Title>{x.title||'L’expérience SWEETY'}</Title><div className="sw-multicolumn-grid">{items.slice(0,4).map(([title,desc],i)=><article key={i}><span>0{i+1}</span><b>{title}</b>{desc&&<p>{desc}</p>}</article>)}</div></Sec>;
}
function Testimonials({ x }) {
  const items=String(x.config?.text||'').split('\n').map(v=>v.split('|').map(t=>t.trim())).filter(v=>v[1]);
  if(!items.length)return null;
  return <Sec extra="sw-testimonials"><Title>{x.title||'Elles parlent de SWEETY'}</Title><div className="sw-testimonial-row">{items.slice(0,6).map(([name,quote,detail],i)=><blockquote key={i}><span aria-hidden="true">“</span><p>{quote}</p><b>{name||'Cliente SWEETY'}</b>{detail&&<small>{detail}</small>}</blockquote>)}</div></Sec>;
}
function VideoSection({ x }) {
  const url=x.config?.video_url;
  if(!safe(url))return null;
  return <Sec extra="sw-video-section"><Title>{x.title||'Dans l’univers SWEETY'}</Title><video controls playsInline preload="metadata" poster={safe(x.config?.image_url)?x.config.image_url:undefined}><source src={url}/></video>{x.config?.text&&<p>{x.config.text}</p>}</Sec>;
}
function AdInvite({ x }) {
  return <section className="sw-ad-invite"><div><span className="sw-kicker">ESPACE PARTENAIRE</span><h2>{x.title || 'Faites connaître votre commerce'}</h2><p>Présentez votre activité à la communauté Sweety Business grâce à un espace publicitaire dédié.</p></div><a className="btn" href="mailto:sweetybusiness@outlook.fr?subject=Publicit%C3%A9%20sur%20Sweety%20Business">Proposer ma publicité ↗</a></section>;
}

export default function Section({ x, s, products = [], onQuickAdd, onOpenProduct }) {
  const c = x.config ?? {};
  switch (x.type) {
    case 'hero_banner': return <Hero x={x} />;
    case 'custom_banner': return safe(c.image_url) ? <Hero x={x} /> : <Pill x={x} />;
    case 'image_slider': return <Slider x={x} ratio="img-frame--wide" products={products} onQuickAdd={onQuickAdd} onOpenProduct={onOpenProduct} />;
    case 'carousel': return <Slider x={x} ratio="img-frame--wide" products={products} onQuickAdd={onQuickAdd} onOpenProduct={onOpenProduct} />;
    case 'lookbook': return <Slider x={x} ratio="img-frame--wide" products={products} onQuickAdd={onQuickAdd} onOpenProduct={onOpenProduct} editorial />;
    case 'categories': return <Categories x={x} />;
    case 'popular': return <Products x={x} s={s} def="Les plus appréciés" filter={(q) => q.eq('is_popular', true)} />;
    case 'new_arrivals': return <Products x={x} s={s} def="Les nouveautés" />;
    case 'recommendations': return <Products x={x} s={s} def="À découvrir" shuffle />;
    case 'promotions': return <Promotions x={x} />;
    case 'partner_ads': return <PartnerAds x={x} />;
    case 'text_image': return <TextImage x={x} />;
    case 'marquee': return <Marquee x={x} />;
    case 'countdown': return <Countdown x={x} />;
    case 'features': return <Features x={x} />;
    case 'collage': return <Collage x={x} />;
    case 'spotlight': return <Spotlight x={x} s={s} />;
    case 'rich_text': return <RichText x={x} />;
    case 'multicolumn': return <MultiColumn x={x} />;
    case 'testimonials': return <Testimonials x={x} />;
    case 'video': return <VideoSection x={x} />;
    case 'collection_list': return <Categories x={x} />;
    case 'image_with_text': return <TextImage x={x} />;
    case 'featured_collection': return <Products x={x} s={s} def="La collection à découvrir" filter={(q) => x.config?.category_id ? q.eq('category_id',x.config.category_id) : q} />;
    case 'ad_invite': return <AdInvite x={x} />;
    default: return null;
  }
}
