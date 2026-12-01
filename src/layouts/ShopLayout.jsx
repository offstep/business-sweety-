import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icons.jsx';
import Icon3D,{Icon3DDefs} from '../components/Icon3D.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { useUnread } from '../hooks/useUnread.js';
import { safe } from '../lib/helpers.js';

export default function ShopLayout(){
 const {settings:s,ready}=useShop(); const {count}=useCart(); const unread=useUnread(); const navigate=useNavigate(); const location=useLocation();
 const onSearch=e=>{e.preventDefault();const q=String(new FormData(e.currentTarget).get('q')||'').trim();navigate(q?'/catalogue?q='+encodeURIComponent(q):'/catalogue');};
 return <><Icon3DDefs/><div className="store-chrome">
  <header className="topbar">
   <Link className="topbar-mark" to="/"><span className="mark-box">S</span><span className="mark-name">{safe(s.logo_url)?<img src={s.logo_url} alt=""/>:null}<b>{s.shop_name||'SWEETY'}</b></span></Link>
   <nav className="desktop-nav"><Link className={location.pathname==='/'?'active':''} to="/">Discover</Link><Link className={location.pathname.startsWith('/catalogue')?'active':''} to="/catalogue">Collection</Link><Link className={location.pathname.startsWith('/favoris')?'active':''} to="/favoris">Saved</Link></nav>
   <div className="topbar-actions"><Link className="round-action" to="/notifications"><Icon3D n="bell"/>{unread>0&&<i>{unread}</i>}</Link><Link className="round-action" to="/catalogue"><Icon3D n="search"/></Link><Link className="bag-action" to="/panier"><Icon3D n="bag"/><span>{count}</span></Link></div>
  </header>
  <div className="search-deck"><form className="new-search" role="search" onSubmit={onSearch}><Icon n="search"/><input name="q" placeholder="Search sneakers, accessories..." aria-label="Rechercher"/><kbd>⌘ K</kbd></form><div className="quick-links"><span>NEW IN</span><span>BESTSELLERS</span><span>ESSENTIALS</span><span>ACCESSORIES</span></div></div>
 </div><main className="store-main">{ready?<Outlet/>:<div className="page-loader"><span>SWEETY</span><i/></div>}</main><BottomNav/></>;
}