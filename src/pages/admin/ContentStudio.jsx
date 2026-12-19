import { Link } from 'react-router-dom';

const tools = [
  { eyebrow: 'IDENTITÉ DE LA BOUTIQUE', title: 'Vitrine & bannières', text: 'Créez plusieurs bannières, choisissez leurs visuels dans la médiathèque, associez des produits et organisez leur ordre.', to: '/admin/vitrine', action: 'Gérer la vitrine', icon: '▤', tone: 'rose' },
  { eyebrow: 'RESSOURCES PARTAGÉES', title: 'Médiathèque', text: 'Importez vos images et vidéos une seule fois. Réutilisez les mêmes fichiers dans les bannières, campagnes et contenus.', to: '/admin/medias', action: 'Ouvrir la médiathèque', icon: '▧', tone: 'violet' },
  { eyebrow: 'EXPÉRIENCE CLIENT', title: 'Pages & contenu', text: 'Gérez les contenus éditoriaux déjà disponibles dans votre boutique.', to: '/admin/contenu', action: 'Modifier le contenu', icon: '▣', tone: 'blue' },
  { eyebrow: 'ACQUISITION', title: 'Campagnes', text: 'Centralisez les publicités et les mises en avant commerciales.', to: '/admin/publicites', action: 'Gérer les campagnes', icon: '◉', tone: 'amber' },
  { eyebrow: 'ANIMATION', title: 'Popups & notifications', text: 'Préparez les messages qui accompagnent les nouveautés, promotions et informations importantes.', to: '/admin/popups', action: 'Gérer les messages', icon: '♧', tone: 'green' },
];

export default function ContentStudio() {
  return <div className="admin-studio">
    <div className="admin-studio-heading"><div><span className="admin-studio-kicker">SWEETY / STUDIO</span><h1>Votre studio de création</h1><p>Tout ce qui façonne l’expérience de votre boutique, réuni au même endroit.</p></div><Link to="/" className="admin-studio-preview">Aperçu de la boutique ↗</Link></div>
    <section className="admin-studio-intro"><div className="admin-studio-intro-mark">✳</div><div><span>UN SEUL ESPACE · DES CONTENUS RÉUTILISABLES</span><h2>Créez une fois. Réutilisez partout.</h2><p>La médiathèque devient votre source commune de visuels. Sélectionnez les ressources existantes depuis les outils de création au lieu de réimporter les mêmes fichiers.</p></div></section>
    <div className="admin-studio-section-head"><div><span>VOS OUTILS</span><h2>Créer et gérer</h2></div><Link to="/admin/medias">Voir tous les médias ↗</Link></div>
    <div className="admin-studio-grid">{tools.map((item, index) => <article className={`admin-studio-card tone-${item.tone}`} key={item.to}><div className="admin-studio-card-top"><span className="admin-studio-card-icon">{item.icon}</span><span>0{index + 1}</span></div><span className="admin-studio-card-eyebrow">{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><Link to={item.to}>{item.action}<span>↗</span></Link></article>)}</div>
    <section className="admin-studio-flow"><div><span>FLUX DE TRAVAIL CONSEILLÉ</span><h2>De l’import à la publication</h2></div><ol><li><b>01</b><span><strong>Importer</strong><small>Ajoutez vos images et vidéos dans la médiathèque.</small></span></li><li><b>02</b><span><strong>Composer</strong><small>Réutilisez ces fichiers dans vos bannières et contenus.</small></span></li><li><b>03</b><span><strong>Publier</strong><small>Enregistrez vos changements et vérifiez le rendu boutique.</small></span></li></ol></section>
  </div>;
}
