import React, { useState } from 'react';
import { money } from '../services/money';
import Icon from './Icon';

function AdCard({ ad, onAdd }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const product = ad.product_detail;
  const image = ad.image_url || product.image_url;

  async function add(buyNow) {
    setBusy(true);
    setMessage('');
    try {
      await onAdd(product);
      if (buyNow) {
        window.location.assign('/checkout');
        return;
      }
      setMessage('Added to your cart');
    } catch (error) {
      setMessage(error.message);
    }
    setBusy(false);
  }

  return (
    <article className="deal-card">
      {ad.label && <span className="deal-label">{ad.label}</span>}
      <h3><a href={`/product/${product.id}`}>{ad.title}</a></h3>
      {ad.text && <p>{ad.text}</p>}
      <div className="deal-price">
        <strong>{money(product.price)}</strong>
        {product.discount_percentage > 0 && <><del>{money(product.original_price)}</del><span>Save {product.discount_percentage}%</span></>}
      </div>
      <div className="deal-actions">
        <button className="deal-buy" type="button" disabled={busy} aria-label={`Buy ${product.name} now`} onClick={() => add(true)}>Buy now</button>
        <button className="deal-add" type="button" disabled={busy} aria-label={`Add ${product.name} to cart`} title="Add to cart" onClick={() => add(false)}><Icon name="bag" size={16} /></button>
      </div>
      {message && <p className="deal-message" role="status">{message}</p>}
      {image && <a className="deal-image" href={`/product/${product.id}`} tabIndex={-1} aria-hidden="true"><img src={image} alt="" loading="lazy" /></a>}
    </article>
  );
}

export default function AdSidebar({ ads, onAdd }) {
  if (!ads.length) return null;
  return (
    <aside className="deal-sidebar" aria-labelledby="deal-heading">
      <h2 id="deal-heading">Worth a look</h2>
      <div className="deal-list">{ads.map((ad) => <AdCard key={ad.id} ad={ad} onAdd={onAdd} />)}</div>
    </aside>
  );
}
