import { Link, useLocation } from 'react-router-dom';
import Icon3D from './Icon3D.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { waLink } from '../lib/helpers.js';

export default function BottomNav() {
  const { pathname } = useLocation();
  const { count } = useCart();
  const { settings: s } = useShop();
  const on = (...hs) => hs.some((h) => (h === '/' ? pathname === '/' : pathname.startsWith(h))) ? 'page' : undefined;
  return (
    <nav className="bnav" aria-label="Navigation principale">
      <Link to="/" aria-current={on('/')}><Icon3D n="home" /><span>Accueil</span></Link>
      <Link to="/catalogue" aria-current={on('/catalogue', '/categories', '/produits')}><Icon3D n="grid" /><span>Catalogue</span></Link>
      <Link to="/panier" aria-current={on('/panier')}><Icon3D n="bag" /><span>Panier</span>{count > 0 && <span className="badge">{count}</span>}</Link>
      {s.whatsapp_number && <a className="wa" href={waLink(s.whatsapp_number, `Bonjour ${s.shop_name}, j'ai une question.`)} target="_blank" rel="noopener noreferrer"><Icon3D n="chat" /><span>WhatsApp</span></a>}
      <Link to="/compte" aria-current={on('/compte')}><Icon3D n="user" /><span>Compte</span></Link>
    </nav>
  );
}