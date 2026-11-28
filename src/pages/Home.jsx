import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { PageSkeleton } from '../components/Skeleton.jsx';
import { sb } from '../lib/supabase.js';
import { useShop } from '../contexts/ShopContext.jsx';
import { useAsync, must } from '../hooks/useAsync.js';
import { CARD_COLS } from '../lib/helpers.js';

const photos = {
  hero: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1800&q=85',
  street: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85',
  clean: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=85',
  style: 'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=1000&q=85',
};

export default function Home() {
  const { settings } = useShop();
  const sections = useAsync(() => must(sb.from('home_sections').select('*').eq('is_visible', true).order('position')), []);
  const products = useAsync(() => must(sb.from('products').select(CARD_COLS).eq('is_active', true).order('created_at', { ascending: false }).limit(8)), []);
  const categories = useAsync(() => must(sb.from('categories').select('id,name,slug,image_url').eq('is_active', true).order('position').order('name').limit(8)), []);

  if (sections.loading || products.loading || categories.loading) return <PageSkeleton />;
  if (sections.error) return <p className="empty">Impossible de charger la boutique.<br /><small>{sections.error.message}</small></p>;

  // La nouvelle vitrine sneakers est la page d'accueil principale.
  // On conserve les blocs éditoriaux utiles de l'administration, sans dupliquer
  // le hero, les catégories et les grilles de produits déjà présents ci-dessous.
  const editorialSections = (sections.data ?? []).filter((x) =>
    !['hero_banner', 'categories', 'popular', 'new_arrivals', 'recommendations'].includes(x.type)
  );

  const items = products.data ?? [];
  const cats = categories.data ?? [];
  return (
    <div className="sneaker-home">
      <section className="sneaker-hero">
        <img src={photos.hero} alt="Sneakers streetwear en gros plan" fetchPriority="high" />
        <div className="sneaker-hero-shade" />
        <div className="sneaker-hero-content">
          <span className="sneaker-eyebrow">SWEETY BUSINESS · SNEAKER CULTURE</span>
          <h1>TON STYLE.<br /><em>TES RÈGLES.</em></h1>
          <p>Les paires qui font la différence. Trouve ton prochain coup de cœur.</p>
          <Link to="/catalogue" className="sneaker-cta">Explorer la collection <span>↗</span></Link>
        </div>
        <span className="sneaker-hero-index">01 / NEW DROP</span>
      </section>

      <div className="sneaker-ticker" aria-label="Univers sneakers">
        <span>FRESH PAIRS</span><i>✳</i><span>STREET CULTURE</span><i>✳</i><span>DAILY ESSENTIALS</span><i>✳</i><span>FRESH PAIRS</span>
      </div>

      {editorialSections.map((x) => <ConfiguredSection key={x.id} x={x} settings={settings} />)}

      {cats.length > 0 && <section className="sneaker-section">
        <div className="sneaker-section-head"><div><span className="sneaker-kicker">TROUVE TON UNIVERS</span><h2>Shop par catégorie</h2></div><Link to="/catalogue">Tout voir ↗</Link></div>
        <div className="sneaker-categories">
          {cats.map((c, i) => <Link to={`/categories/${encodeURIComponent(c.slug)}`} className="sneaker-category" key={c.id}>
            <div className="sneaker-category-image">{c.image_url ? <img src={c.image_url} alt="" loading="lazy" /> : <img src={[photos.street, photos.clean, photos.style][i % 3]} alt="" loading="lazy" />}</div>
            <span>{c.name}</span><b>↗</b>
          </Link>)}
        </div>
      </section>}

      <section className="sneaker-feature">
        <div className="sneaker-feature-copy"><span className="sneaker-kicker">THE STREET EDIT · 2026</span><h2>La rue est<br />ton runway.</h2><p>Des silhouettes rétro aux formes audacieuses, compose ton look à ta façon.</p><Link to="/catalogue" className="sneaker-outline-cta">Voir les sneakers <span>↗</span></Link></div>
        <div className="sneaker-feature-photo"><img src={photos.street} alt="Sneaker rouge au style urbain" loading="lazy" /></div>
      </section>

      <section className="sneaker-section sneaker-products">
        <div className="sneaker-section-head"><div><span className="sneaker-kicker">SÉLECTION SWEETY</span><h2>Les dernières pépites</h2></div><Link to="/catalogue">Tout le catalogue ↗</Link></div>
        {items.length ? <div className="pgrid">{items.slice(0, 8).map(p => <ProductCard key={p.id} p={p} s={settings} />)}</div> : <div className="sneaker-empty"><p>La prochaine sélection arrive bientôt.</p><Link to="/catalogue">Découvrir la boutique ↗</Link></div>}
      </section>

      <section className="sneaker-bottom-banner">
        <img src={photos.clean} alt="Sneaker minimaliste" loading="lazy" />
        <div><span className="sneaker-kicker">MAKE EVERY STEP COUNT</span><h2>Prêt à upgrader<br />ton game ?</h2><Link to="/catalogue" className="sneaker-cta">Trouver ma paire <span>↗</span></Link></div>
      </section>
      <p className="sneaker-photo-credit">Photographies d’ambiance : Unsplash. Les produits et leurs prix proviennent du catalogue Sweety Business.</p>
    </div>
  );
}

// Import différé ici pour conserver exactement le moteur de sections de l'administration.
import Section from '../components/HomeSections.jsx';
function ConfiguredSection({ x, settings }) { return <Section x={x} s={settings} />; }
