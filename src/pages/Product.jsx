import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Img from '../components/Img.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Gallery from '../components/Gallery.jsx';
import FavButton from '../components/FavButton.jsx';
import { ProductSkeleton } from '../components/Skeleton.jsx';
import { sb } from '../lib/supabase.js';
import { useShop } from '../contexts/ShopContext.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useAsync, must } from '../hooks/useAsync.js';
import { CARD_COLS, fcfa, safe, sortBy, waLink } from '../lib/helpers.js';

export default function Product() {
  const { slug } = useParams();
  const { settings: s } = useShop();
  const { data: p, loading } = useAsync(async () => {
    const { data, error } = await sb.from('products')
      .select('*, product_images(*), option_types(*, option_values(*)), product_variant_size_availability(*), supplements(*, supplement_option_types(*))')
      .eq('slug', slug || '').eq('is_active', true).maybeSingle();
    if (error) throw error;
    return data ?? null;
  }, [slug]);

  if (loading) return <ProductSkeleton />;
  if (!p) return <p className="empty">Produit introuvable.</p>;
  return <ProductView key={p.id} p={p} s={s} />;
}

function ProductView({ p, s }) {
  const { add } = useCart();
  const images = useMemo(() => sortBy(p.product_images).filter((im) => safe(im.url)), [p]);
  const types = useMemo(() => sortBy(p.option_types).map((t) => ({ ...t, values: sortBy(t.option_values) })), [p]);
  const sups = useMemo(() => (p.supplements || []).filter((x) => x.is_active !== false), [p]);

  const [sel, setSel] = useState({});                       // typeId -> valueId
  const [supSel, setSupSel] = useState(() => Object.fromEntries(sups.map((x) => [x.id, { on: !!x.is_required, opts: {} }])));
  const [qty, setQty] = useState(1);
  const [idx, setIdx] = useState(0);
  const [added, setAdded] = useState(false);

  const normalized = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const sizeType = types.find((t) => normalized(t.name).includes('pointure'));
  const colorType = types.find((t) => normalized(t.name).includes('couleur'));
  const selectedSize = sizeType?.values.find((v) => v.id === sel[sizeType.id]);
  const selectedColor = colorType?.values.find((v) => v.id === sel[colorType.id]);
  const availability = p.product_variant_size_availability || [];
  const pairAvailable = (color, size) => {
    const pair = availability.find((x) => x.color_value_id === color.id && x.size_value_id === size.id);
    return pair ? pair.is_available === true : color.is_available !== false && size.is_available !== false;
  };
  const unavailablePair = !!(selectedSize && selectedColor && !pairAvailable(selectedColor, selectedSize));
  const alternativeColors = unavailablePair
    ? colorType.values.filter((v) => v.id !== selectedColor.id && pairAvailable(v, selectedSize))
    : [];

  const chosen = () => types.map((t) => ({ name: t.name, label: t.values.find((v) => v.id === sel[t.id])?.label })).filter((o) => o.label);
  const chosenSups = () => sups.filter((x) => supSel[x.id].on).map((x) => ({
    id: x.id, name: x.name, price: x.price,
    options: Object.fromEntries((x.supplement_option_types || []).map((o) => [o.name, supSel[x.id].opts[o.id]]).filter(([, v]) => v)),
  }));
  const problem = () => {
    const t = types.find((x) => !sel[x.id]);
    if (t) return `Choisis : ${t.name}`;
    for (const x of sups.filter((y) => supSel[y.id].on)) {
      const o = (x.supplement_option_types || []).find((z) => !supSel[x.id].opts[z.id]);
      if (o) return `${x.name} : choisis ${o.name}`;
    }
    return '';
  };
  const supPerUnit = () => chosenSups().reduce((n, x) => n + x.price, 0);
  const message = () => {
    const o = chosen().map((x) => `${x.name} : ${x.label}`).join(', ');
    const su = chosenSups().map((x) => `${x.name}${Object.values(x.options).length ? ` (${Object.values(x.options).join(', ')})` : ''} +${fcfa(x.price)}`).join('\n  ');
    return `Bonjour, je souhaite commander :\n• ${p.name} — ${fcfa(p.price)}${o ? `\nVariantes : ${o}` : ''}${su ? `\nSuppléments :\n  ${su}` : ''}\nQuantité : ${qty}\nTotal : ${fcfa((p.price + supPerUnit()) * qty)}\nLien : ${window.location.href}`;
  };

  const pickValue = (typeId, valueId) => {
    setSel((c) => ({ ...c, [typeId]: valueId }));
    const v = types.flatMap((t) => t.values).find((x) => x.id === valueId);
    const i = images.findIndex((im) => im.id === v?.image_id); // l'image suit la couleur choisie
    if (i >= 0) setIdx(i);
    setAdded(false);
  };
  const toggleSup = (id, on) => { setSupSel((c) => ({ ...c, [id]: { ...c[id], on } })); setAdded(false); };
  const pickSupOpt = (id, optId, v) => setSupSel((c) => ({ ...c, [id]: { ...c[id], opts: { ...c[id].opts, [optId]: v } } }));

  const addToCart = () => {
    if (problem()) return;
    const options = Object.fromEntries(chosen().map((o) => [o.name, o.label]));
    const supplements = chosenSups();
    add({
      key: JSON.stringify([p.id, options, supplements]), productId: p.id, slug: p.slug, name: p.name,
      image: (selectedColor?.image_id ? images.find((im) => im.id === selectedColor.image_id)?.url : null) || images[0]?.url || '', unitPrice: p.price, supplementsPerUnit: supPerUnit(), qty, options, supplements,
    });
    setAdded(true);
  };

  const share = async () => {
    try {
      const blob = await (await fetch(images[idx].url)).blob();
      const file = new File([blob], 'produit.jpg', { type: blob.type });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: message() }); return; }
    } catch { /* repli sur WhatsApp */ }
    window.open(waLink(s.whatsapp_number, message()), '_blank', 'noopener');
  };

  const err = unavailablePair ? 'Cette combinaison couleur/pointure est indisponible.' : problem();
  const video = safe(p.video_url)
    ? (/\.(mp4|webm)(\?|$)/i.test(p.video_url)
      ? <video className="vid" controls preload="none" playsInline src={p.video_url} />
      : <a className="btn btn--ghost" style={{ marginTop: 12 }} href={p.video_url} target="_blank" rel="noopener noreferrer">Voir la vidéo</a>)
    : null;

  return (
    <>
      <section className="float-section">
        <Gallery images={images} index={idx} onChange={setIdx} name={p.name} />
        {video}
        <div className="title-row"><h1 className="sec-title">{p.name}</h1><FavButton id={p.id} name={p.name} inline /></div>
        <div className="price big-price">{fcfa(p.price)}</div>
        <div className="stock stock--ok">Disponible à la commande</div>
        {p.description && <p style={{ whiteSpace: 'pre-line' }}>{p.description}</p>}

        {types.map((t) => (
          <div className="field" key={t.id}>
            <span>{t.name}</span>
            {t.kind === 'select' ? (
              <select value={sel[t.id] || ''} onChange={(e) => pickValue(t.id, e.target.value)}>
                <option value="">Choisir</option>
                {t.values.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
              </select>
            ) : (
              <div className="opts">
                {t.values.map((v) => (
                  <button key={v.id} className="opt" aria-pressed={sel[t.id] === v.id} onClick={() => pickValue(t.id, v.id)}>
                    {v.color_hex && <i className="dot" style={{ background: v.color_hex }} />}{v.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {unavailablePair && (
          <section className="sb-unavailable-card" role="status" style={{ maxWidth: 760, margin: '18px auto', padding: 18, border: '1px solid #ead9d2', borderRadius: 16, background: '#fff9f6' }}>
            <strong style={{ display: 'block', color: '#8a4936', fontSize: 15 }}>Cette combinaison n'est pas disponible</strong>
            <p style={{ margin: '7px 0 12px', color: '#765d55', fontSize: 13 }}>La couleur {selectedColor.label} n'est pas disponible en pointure {selectedSize.label}.</p>
            {alternativeColors.length ? (
              <>
                <span style={{ display: 'block', marginBottom: 10, color: '#35415b', fontSize: 12, fontWeight: 700 }}>Ces couleurs sont disponibles dans ta pointure :</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {alternativeColors.map((v) => (
                    <button type="button" key={v.id} onClick={() => pickValue(colorType.id, v.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', border: '1px solid #dfe4ec', borderRadius: 12, background: '#fff', color: '#243454', cursor: 'pointer' }}>
                      <i style={{ width: 18, height: 18, borderRadius: '50%', background: v.color_hex || '#d9deea', border: '1px solid #d6dbe4' }} />
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{v.label}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : <p style={{ margin: 0, color: '#765d55', fontSize: 12 }}>Aucune autre couleur n'est disponible dans cette pointure pour le moment.</p>}
          </section>
        )}

        {sups.length > 0 && <h2 className="sec-title" style={{ marginTop: 22 }}>Suppléments</h2>}
        {sups.map((x) => (
          <div className="float-card sup" key={x.id}>
            <Img src={x.image_url} ratio="img-frame--square" alt={x.name} />
            <div>
              <label>
                <input type="checkbox" checked={supSel[x.id].on} disabled={!!x.is_required} onChange={(e) => toggleSup(x.id, e.target.checked)} />
                {' '}{x.name} <span className="price">+{fcfa(x.price)}</span>
              </label>
              {x.description && <small className="muted">{x.description}</small>}
              {supSel[x.id].on && (x.supplement_option_types || []).map((o) => (
                <div className="field" key={o.id}>
                  <span>{o.name}</span>
                  <select value={supSel[x.id].opts[o.id] || ''} onChange={(e) => pickSupOpt(x.id, o.id, e.target.value)}>
                    <option value="">Choisir</option>
                    {(o.values || []).map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="field">
          <span>Quantité</span>
          <div className="qty">
            <button aria-label="Moins" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <b>{qty}</b>
            <button aria-label="Plus" onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button>
          </div>
        </div>
        <div className="price big-price">Total : {fcfa((p.price + supPerUnit()) * qty)}</div>
        {err && <p className="muted">{err}</p>}
        <div className="actions">
          <button className="btn" disabled={!!err} onClick={addToCart}>Ajouter au panier</button>
          {s.whatsapp_number && (
            <a className="btn wa" href={waLink(s.whatsapp_number, message())} target="_blank" rel="noopener noreferrer">Contacter sur WhatsApp</a>
          )}
          {typeof navigator !== 'undefined' && navigator.canShare && images.length > 0 && (
            <button className="btn btn--ghost" onClick={share}>Envoyer avec la photo</button>
          )}
        </div>
        {added && <div className="toast">Ajouté au panier. <Link className="link" to="/panier">Voir le panier</Link></div>}
      </section>
      <Recos p={p} s={s} />
    </>
  );
}

function Recos({ p, s }) {
  const { data } = useAsync(async () => {
    let q = sb.from('products').select(CARD_COLS).eq('is_active', true).neq('id', p.id).order('created_at', { ascending: false }).limit(8);
    if (p.category_id) q = q.eq('category_id', p.category_id);
    return must(q);
  }, [p.id]);
  if (!data?.length) return null;
  return (
    <section className="float-section">
      <h2 className="sec-title">Recommandations</h2>
      <div className="carousel">{data.map((r) => <ProductCard key={r.id} p={r} s={s} />)}</div>
    </section>
  );
}
