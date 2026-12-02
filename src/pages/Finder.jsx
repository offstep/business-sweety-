import { useNavigate } from 'react-router-dom';
import ShoeFinder from '../components/ShoeFinder.jsx';
import { useAsync, must } from '../hooks/useAsync.js';
import { sb } from '../lib/supabase.js';
import { useShop } from '../contexts/ShopContext.jsx';
import { waLink } from '../lib/helpers.js';

export default function Finder() {
  const navigate = useNavigate();
  const { settings } = useShop();
  const { data, loading, error } = useAsync(async () => {
    const [products, categories] = await Promise.all([
      must(sb.from('products')
        .select('id,name,slug,description,price,is_popular,category_id,product_images(url,position),option_types(name,option_values(label,is_available,color_hex)),product_variant_size_availability(color_value_id,size_value_id,is_available)')
        .eq('is_active', true).order('created_at', { ascending: false }).limit(200)),
      must(sb.from('categories').select('id,name,slug').eq('is_active', true).order('position').order('name')),
    ]);
    return { products, categories };
  }, []);

  if (error) return <section className="float-section"><h1 className="sec-title">Trouver ma paire</h1><p className="empty">Impossible de charger les produits. Réessaie dans un instant.</p></section>;

  return <ShoeFinder
    products={data?.products || []}
    categories={data?.categories || []}
    loading={loading}
    onOpenProduct={(p) => navigate(`/produits/${encodeURIComponent(p.slug)}`)}
    onQuickAdd={(p) => navigate(`/produits/${encodeURIComponent(p.slug)}`)}
    onPreorder={(p, size, color) => {
      const message = `Bonjour, je souhaite demander une précommande pour ${p.name}${color ? ` en couleur ${color}` : ''}${size ? ` en pointure ${size}` : ''}. Voici le produit : ${window.location.origin}${window.location.pathname}#/produits/${p.slug}`;
      if (settings.whatsapp_number) window.open(waLink(settings.whatsapp_number, message), '_blank', 'noopener,noreferrer');
    }}
  />;
}
