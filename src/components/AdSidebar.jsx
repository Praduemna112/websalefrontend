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
    <article className="ad-card">
      {ad.label && <span className="ad-label">{ad.label}</span>}
      <h3><a href={`/product/${product.id}`}>{ad.title}</a></h3>
      {ad.text && <p>{ad.text}</p>}
      <div className="ad-price">
        <strong>{money(product.price)}</strong>
        {product.discount_percentage > 0 && <><del>{money(product.original_price)}</del><span>Save {product.discount_percentage}%</span></>}
      </div>
      <div className="ad-actions">
        <button className="ad-buy" type="button" disabled={busy} aria-label={`Buy ${product.name} now`} onClick={() => add(true)}>Buy now</button>
        <button className="ad-add" type="button" disabled={busy} aria-label={`Add ${product.name} to cart`} title="Add to cart" onClick={() => add(false)}><Icon name="bag" size={16} /></button>
      </div>
      {message && <p className="ad-message" role="status">{message}</p>}
      {image && <a className="ad-image" href={`/product/${product.id}`} tabIndex={-1} aria-hidden="true"><img src={image} alt="" loading="lazy" /></a>}
    </article>
  );
}

export default function AdSidebar({ ads, onAdd }) {
  if (!ads.length) return null;
  return (
    <aside className="ad-sidebar" aria-labelledby="ad-heading">
      <h2 id="ad-heading">Worth a look</h2>
      <div className="ad-list">{ads.map((ad) => <AdCard key={ad.id} ad={ad} onAdd={onAdd} />)}</div>
    </aside>
  );
}
