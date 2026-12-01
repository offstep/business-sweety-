import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { PageSkeleton } from '../components/Skeleton.jsx';
import { sb } from '../lib/supabase.js';
import { useShop } from '../contexts/ShopContext.jsx';
import { useAsync, must } from '../hooks/useAsync.js';
import { CARD_COLS } from '../lib/helpers.js';

const photos = {
  hero: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1900&q=88',
  detail: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=88',
  street: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=88',
};

export default function Home() {
  const { settings } = useShop();
  const sections = useAsync(() => must(sb.from('home_sections').select('*').eq('is_visible', true).order('position')), []);
  const products = useAsync(() => must(sb.from('products').select(CARD_COLS).eq('is_active', true).order('created_at', { ascending: false }).limit(8)), []);
  const categories = useAsync(() => must(sb.from('categories').select('id,name,slug,image_url').eq('is_active', true).order('position').order('name').limit(8)), []);

  if (sections.loading || products.loading || categories.loading) return <PageSkeleton />;
  if (sections.error) return <p className="empty">Impossible de charger la boutique.<br /><small>{sections.error.message}</small></p>;

  const editorialSections = (sections.data ?? []).filter((x) =>
    !['hero_banner', 'categories', 'popular', 'new_arrivals', 'recommendations'].includes(x.type)
  );
  const items = products.data ?? [];
  const cats = categories.data ?? [];

  return (
    <div className="sw-home">
      <section className="sw-hero">
        <img src={photos.hero} alt="Sélection de sneakers Sweety" fetchPriority="high" />
        <div className="sw-hero-gradient" />
        <div className="sw-hero-grid" />
        <div className="sw-hero-copy">
          <span className="sw-label">SWEETY / 2026 DROP</span>
          <h1>MOVE<br /><i>DIFFERENT.</i></h1>
          <p>Des paires choisies pour ton quotidien. Simple, net, iconique.</p>
          <Link to="/catalogue" className="sw-primary">Explorer la collection <span>↗</span></Link>
        </div>
        <div className="sw-hero-meta"><span>01</span><span>SCROLL TO SHOP</span></div>
      </section>

      <div className="sw-marquee" aria-label="Sweety">
        <span>NEW SEASON</span><b>✦</b><span>AUTHENTIC STYLE</span><b>✦</b><span>SNEAKERS</span><b>✦</b><span>SWEETY</span>
      </div>

      {editorialSections.map((x) => <div key={x.id} className="sw-editorial"><ConfiguredSection x={x} settings={settings} /></div>)}

      {cats.length > 0 && (
        <section className="sw-block">
          <div className="sw-heading"><div><span className="sw-label dark">SHOP BY MOOD</span><h2>Choisis ton terrain.</h2></div><Link to="/catalogue">Voir tout ↗</Link></div>
          <div className="sw-category-grid">
            {cats.map((c, i) => (
              <Link to={`/categories/${encodeURIComponent(c.slug)}`} className="sw-category" key={c.id}>
                <div className="sw-category-img">
                  <img src={c.image_url || [photos.street, photos.detail, photos.hero][i % 3]} alt="" loading="lazy" />
                  <span>0{i + 1}</span>
                </div>
                <div><strong>{c.name}</strong><small>Explorer ↗</small></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="sw-feature">
        <div className="sw-feature-image"><img src={photos.detail} alt="Détail d'une sneaker" loading="lazy" /></div>
        <div className="sw-feature-copy">
          <span className="sw-label dark">THE SWEETY STANDARD</span>
          <h2>Moins de bruit.<br />Plus de style.</h2>
          <p>Une boutique pensée pour aller droit à l'essentiel : de belles paires, des infos claires et une expérience rapide.</p>
          <Link to="/catalogue" className="sw-secondary">Voir les sneakers <span>↗</span></Link>
        </div>
      </section>

      <section className="sw-block sw-products">
        <div className="sw-heading"><div><span className="sw-label dark">JUST DROPPED</span><h2>Les pièces du moment.</h2></div><Link to="/catalogue">Catalogue ↗</Link></div>
        {items.length ? <div className="pgrid">{items.map(p => <ProductCard key={p.id} p={p} s={settings} />)}</div> : (
          <div className="sw-empty"><strong>La sélection arrive.</strong><span>Les prochaines paires seront bientôt disponibles.</span></div>
        )}
      </section>

      <section className="sw-final">
        <img src={photos.street} alt="" loading="lazy" />
        <div className="sw-final-overlay" />
        <div className="sw-final-copy">
          <span className="sw-label">SWEETY CLUB</span>
          <h2>Your next<br /><i>favorite pair.</i></h2>
          <Link to="/catalogue" className="sw-primary">Shop maintenant <span>↗</span></Link>
        </div>
      </section>
    </div>
  );
}

import Section from '../components/HomeSections.jsx';
function ConfiguredSection({ x, settings }) { return <Section x={x} s={settings} />; }
