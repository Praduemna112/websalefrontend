import React, { useState } from 'react';
import { money } from '../services/money';
import Icon from './Icon';

export default function ProductCard({ product, onAdd }) {
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');
  const discount = product.discount_percentage;
  const url = `/product/${product.id}`;

  async function addToBag() {
    setAdding(true);
    setMessage('');
    try {
      await onAdd(product);
      setMessage('Added to your cart');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="shop-card">
      {/* The name below is the same link, so this one is skipped by keyboard and screen readers. */}
      <a className="shop-card-image" href={url} tabIndex={-1} aria-hidden="true">
        {product.image_url
          ? <img src={product.image_url} alt="" loading="lazy" />
          : <span>{product.name.slice(0, 1)}</span>}
        {discount > 0 && <span className="shop-card-discount">−{discount}%</span>}
        {product.stock > 0 && product.stock < 6 && <span className="shop-card-stock">Only {product.stock} left</span>}
      </a>
      <div className="shop-card-body">
        <span className="shop-eyebrow">{product.category_name || 'Websale'}</span>
        <h3><a href={url}>{product.name}</a></h3>
        <p>{product.description}</p>
        <div className="shop-card-buy">
          <div>
            <strong>{money(product.price)}</strong>
            {discount > 0 && <del>{money(product.original_price)}</del>}
          </div>
          <button type="button" aria-label={product.stock ? `Add ${product.name} to cart` : `${product.name} is sold out`} onClick={addToBag} disabled={adding || !product.stock}>
            {adding ? 'Adding…' : product.stock ? <>Add <Icon name="plus" size={15} /></> : 'Sold out'}
          </button>
        </div>
        {message && <p className="shop-card-message" role="status">{message}</p>}
      </div>
    </article>
  );
}
