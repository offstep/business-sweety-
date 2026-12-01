import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icons.jsx';
import Icon3D,{Icon3DDefs} from '../components/Icon3D.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { useUnread } from '../hooks/useUnread.js';
import { safe } from '../lib/helpers.js';

export default function ShopLayout(){
 const {settings:s,ready}=useShop();
 const {count}=useCart();
 const unread=useUnread();
 const navigate=useNavigate();
 const location=useLocation();
 const onSearch=e=>{
  e.preventDefault();
  const q=String(new FormData(e.currentTarget).get('q')||'').trim();
  navigate(q?'/catalogue?q='+encodeURIComponent(q):'/catalogue');
 };
 return <>
  <Icon3DDefs/>
  <div className="store-chrome">
   <div className="announcement-bar">LA SÉLECTION SWEETY · LE STYLE EN MOUVEMENT</div>
   <header className="topbar">
    <Link className="topbar-mark" to="/" aria-label="SWEETY, accueil">
     <span className="mark-box">S</span>
     <span className="mark-name">{safe(s.logo_url)?<img src={s.logo_url} alt=""/>:null}<b>{s.shop_name||'SWEETY'}</b><small>STORE</small></span>
    </Link>
    <nav className="desktop-nav" aria-label="Navigation principale">
     <Link className={location.pathname==='/'?'active':''} to="/">Accueil</Link>
     <Link className={location.pathname.startsWith('/catalogue')||location.pathname.startsWith('/categories')?'active':''} to="/catalogue">Collection</Link>
     <Link className={location.pathname.startsWith('/favoris')?'active':''} to="/favoris">Favoris</Link>
    </nav>
    <div className="topbar-actions">
     <Link className="round-action" to="/notifications" aria-label="Notifications"><Icon3D n="bell"/>{unread>0&&<i>{unread}</i>}</Link>
     <Link className="round-action search-shortcut" to="/catalogue" aria-label="Rechercher"><Icon3D n="search"/></Link>
     <Link className="bag-action" to="/panier" aria-label={`Panier, ${count} article(s)`}><Icon3D n="bag"/><span>{count}</span></Link>
    </div>
   </header>
   <div className="search-deck">
    <form className="new-search" role="search" onSubmit={onSearch}>
     <Icon n="search"/><input name="q" placeholder="Rechercher un article, une marque…" aria-label="Rechercher"/>
     <kbd>⌕</kbd>
    </form>
    <div className="quick-links"><span>NOUVEAUTÉS</span><span>COUPS DE CŒUR</span><span>ESSENTIELS</span><span>ACCESSOIRES</span></div>
   </div>
  </div>
  <main className="store-main">{ready?<Outlet/>:<div className="page-loader"><span>SWEETY</span><i/></div>}</main>
  <footer className="store-footer"><span className="footer-brand">SWEETY<span>®</span></span><span>Le style en mouvement.</span><Link to="/catalogue">Découvrir la collection ↗</Link></footer>
  <BottomNav/>
 </>;
}