import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import Icon from './Icon';
import './CartDrawer.css';

function money(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
}

// Mounted only while open, so the native dialog handles focus and Escape.
export default function CartDrawer({ cart, sessionId, onCartUpdate, onClose }) {
  const dialog = useRef(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const items = cart?.items || [];
  const count = cart?.total_items || 0;

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function changeItem(itemId, method, quantity) {
    setUpdating(true);
    setError('');
    try {
      const result = await api(`/api/cart/items/${itemId}/?session_id=${encodeURIComponent(sessionId)}`, {
        method,
        ...(method === 'PUT' ? { body: JSON.stringify({ quantity }) } : {}),
      });
      onCartUpdate(result.cart);
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <dialog
      className="cart-drawer"
      ref={dialog}
      aria-labelledby="cart-drawer-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className="cart-drawer-panel">
        <div className="cart-drawer-header">
          <div>
            <span>Your basket</span>
            <h2 id="cart-drawer-title">{count} {count === 1 ? 'item' : 'items'}</h2>
          </div>
          <button className="cart-drawer-close" type="button" aria-label="Close basket" onClick={onClose}><Icon name="close" /></button>
        </div>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {!cart ? (
          <div className="cart-drawer-empty"><p>Loading your basket…</p></div>
        ) : items.length ? (
          <>
            <ul className="cart-drawer-items">
              {items.map(({ id, product, quantity, subtotal }) => (
                <li key={id}>
                  <div className="cart-drawer-image">
                    {product.image_url ? <img src={product.image_url} alt="" /> : product.name.slice(0, 1)}
                  </div>
                  <div className="cart-drawer-details">
                    <a href={`/product/${product.id}`}><strong>{product.name}</strong></a>
                    <span>{money(subtotal)}</span>
                    <div className="cart-drawer-quantity">
                      <button type="button" aria-label={`Decrease ${product.name}`} disabled={updating || quantity <= 1} onClick={() => changeItem(id, 'PUT', quantity - 1)}>−</button>
                      <span>{quantity}</span>
                      <button type="button" aria-label={`Increase ${product.name}`} disabled={updating || quantity >= product.stock} onClick={() => changeItem(id, 'PUT', quantity + 1)}>+</button>
                      <button className="cart-drawer-remove" type="button" aria-label={`Remove ${product.name}`} disabled={updating} onClick={() => changeItem(id, 'DELETE')}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="cart-drawer-footer">
              <div className="cart-drawer-total"><span>Total</span><strong>{money(cart.total_amount)}</strong></div>
              <a className="cart-drawer-action" href="/checkout">Checkout <Icon name="arrow" size={16} /></a>
              <a className="cart-drawer-link" href="/cart">View full cart</a>
            </div>
          </>
        ) : (
          <div className="cart-drawer-empty">
            <span className="cart-drawer-bag"><Icon name="bag" size={25} /></span>
            <h3>Your basket is empty</h3>
            <p>Add something you like to get started.</p>
            <a className="cart-drawer-action" href="/#collection" onClick={onClose}>Start shopping</a>
          </div>
        )}
      </div>
    </dialog>
  );
}
