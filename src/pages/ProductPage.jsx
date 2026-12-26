import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import ProductGallery from '../components/ProductGallery';
import { api } from '../services/api';
import { money } from '../services/money';
import './Storefront.css';
import './ProductPage.css';

const MAX_QUANTITY = 10;
const RELATED_COUNT = 4;

// "RAM: 16 GB" becomes a table row. A line without a colon spans the whole row.
function parseSpecifications(text) {
  return (text || '').split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const colon = line.indexOf(':');
    return colon > 0 ? [line.slice(0, colon).trim(), line.slice(colon + 1).trim()] : ['', line];
  });
}

function StockStatus({ stock }) {
  if (!stock) return <p className="product-stock is-out">Out of stock</p>;
  if (stock < 6) return <p className="product-stock is-low">Only {stock} left in stock</p>;
  return <p className="product-stock">In stock</p>;
}

export default function ProductPage({ productId, sessionId, cart, onCartChange }) {
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    api(`/api/products/${productId}/?visible=true`)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        document.title = `${data.name} | Websale`;
        if (!data.category) return;
        const params = new URLSearchParams({ visible: 'true', in_stock: 'true', category: data.category, page_size: RELATED_COUNT + 1 });
        api(`/api/products/?${params}`)
          .then(({ results }) => active && setRelated(results.filter(({ id }) => id !== data.id).slice(0, RELATED_COUNT)))
          .catch(() => {});
      })
      .catch((requestError) => active && setLoadError(requestError.message));
    return () => { active = false; };
  }, [productId]);

  async function addToCart(id, count) {
    await api('/api/cart/add/', {
      method: 'POST',
      body: JSON.stringify({ product_id: id, quantity: count, session_id: sessionId }),
    });
    await onCartChange();
  }

  const cartItem = cart?.items.find((item) => item.product.id === product?.id);

  async function changeCartQuantity(count) {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      await api(`/api/cart/items/${cartItem.id}/?session_id=${encodeURIComponent(sessionId)}`, {
        method: count ? 'PUT' : 'DELETE',
        ...(count ? { body: JSON.stringify({ quantity: count }) } : {}),
      });
      await onCartChange();
      if (!count) setQuantity(1);
    } catch (changeError) {
      setError(changeError.message);
    }
    setBusy(false);
  }

  async function buy(goToCheckout) {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      // Once the product is in the cart, its quantity there is what gets ordered.
      if (!cartItem) await addToCart(product.id, quantity);
      if (goToCheckout) {
        window.location.assign('/checkout');
        return;
      }
      setMessage('Added to your cart');
    } catch (buyError) {
      setError(buyError.message);
    }
    setBusy(false);
  }

  if (loadError) {
    return (
      <main className="narrow-page empty-state">
        <h1>We couldn’t open this product</h1>
        <p>It may no longer be available. ({loadError})</p>
        <a className="button button-primary" href="/#collection">See all products</a>
      </main>
    );
  }
  if (!product) return <main className="narrow-page"><p className="loading-state">Loading product…</p></main>;

  const discount = product.discount_percentage;
  const photos = [product.image_url, ...(product.images || []).map((image) => image.image_url)].filter(Boolean);
  const specifications = parseSpecifications(product.specifications);
  return (
    <main className="product-page">
      <nav className="product-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        {product.category && <><span aria-hidden="true">›</span><a href={`/?category=${product.category}#collection`}>{product.category_name}</a></>}
        <span aria-hidden="true">›</span><span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-layout">
        <ProductGallery name={product.name} photos={photos} />

        <section className="product-details">
          {product.brand && <a className="shop-eyebrow" href={`/?${new URLSearchParams({ search: product.brand })}`}>{product.brand}</a>}
          <h1>{product.name}</h1>
          <div className="product-price">
            {discount > 0 && <span className="product-discount">−{discount}%</span>}
            <strong>{money(product.price)}</strong>
          </div>
          {discount > 0 && (
            <p className="product-saving">M.R.P. <del>{money(product.original_price)}</del> · You save {money(product.original_price - product.price)}</p>
          )}
          {product.description && <><h2>About this item</h2><p className="product-description">{product.description}</p></>}
          {specifications.length > 0 && (
            <>
              <h2>Specifications</h2>
              <table className="product-specs">
                <tbody>
                  {specifications.map(([name, value], index) => (
                    <tr key={index}>{name ? <><th scope="row">{name}</th><td>{value}</td></> : <td colSpan="2">{value}</td>}</tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>

        <aside className="product-buy" aria-label="Buy this product">
          <strong className="product-buy-price">{money(product.price * (cartItem?.quantity || quantity))}</strong>
          <StockStatus stock={product.stock} />
          <ul>
            <li>Free delivery</li>
            <li>Pay cash when your order arrives</li>
          </ul>
          {cartItem && (
            <div className="product-in-cart" role="group" aria-label="Quantity in your cart">
              <span>In your cart</span>
              <div className="product-stepper">
                <button type="button" aria-label={cartItem.quantity > 1 ? 'Decrease quantity' : 'Remove from cart'} disabled={busy} onClick={() => changeCartQuantity(cartItem.quantity - 1)}>−</button>
                <strong aria-live="polite">{cartItem.quantity}</strong>
                <button type="button" aria-label="Increase quantity" disabled={busy || cartItem.quantity >= product.stock} onClick={() => changeCartQuantity(cartItem.quantity + 1)}>+</button>
              </div>
            </div>
          )}
          {!cartItem && product.stock > 0 && (
            <>
              <label>Quantity
                <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
                  {Array.from({ length: Math.min(product.stock, MAX_QUANTITY) }, (_, index) => <option key={index}>{index + 1}</option>)}
                </select>
              </label>
              <button className="product-add" type="button" disabled={busy} onClick={() => buy(false)}>Add to cart</button>
            </>
          )}
          {product.stock > 0 && <button className="product-buy-now" type="button" disabled={busy} onClick={() => buy(true)}>Buy now</button>}
          {message && <p className="product-message" role="status">{message}. <a href="/cart">View cart</a></p>}
          {error && <p className="product-message is-error" role="alert">{error}</p>}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="product-related">
          <h2>More in {product.category_name}</h2>
          <div className="shop-grid">
            {related.map((item) => <ProductCard key={item.id} product={item} onAdd={({ id }) => addToCart(id, 1)} />)}
          </div>
        </section>
      )}
    </main>
  );
}
