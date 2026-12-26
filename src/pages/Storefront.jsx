import React, { useEffect, useState } from 'react';
import AdPopup from '../components/AdPopup';
import AdSidebar from '../components/AdSidebar';
import HeroSlider from '../components/HeroSlider';
import ProductCard from '../components/ProductCard';
import ProductFilters, { NO_FILTERS, filterParams } from '../components/ProductFilters';
import { api, unwrapList } from '../services/api';
import './Storefront.css';

const PAGE_SIZE = 24;

export default function Storefront({ sessionId, onCartChange }) {
  // The header's search box, its suggestions and the Offers link arrive through the URL.
  const urlParams = new URLSearchParams(window.location.search);
  const search = (urlParams.get('search') || '').trim();

  const [categories, setCategories] = useState([]);
  const [ads, setAds] = useState([]);
  const [filters, setFilters] = useState({
    ...NO_FILTERS,
    category: Number(urlParams.get('category')) || '',
    discount: urlParams.get('offers') === '1' ? 'any' : '',
  });
  const [priceRange, setPriceRange] = useState(null);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ products: [], count: 0, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/categories/?is_active=true&page_size=100')
      .then((data) => setCategories(unwrapList(data)))
      .catch((loadError) => setError(loadError.message));
    // Ads are an extra: if they fail to load, the shop works without them.
    api('/api/advertisements/?visible=true').then(setAds).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ ...filterParams(filters), visible: 'true', page, page_size: PAGE_SIZE });
    if (search) params.set('search', search);
    setLoading(true);
    setError('');
    api(`/api/products/?${params}`)
      .then((data) => {
        if (!active) return;
        setResult((current) => ({
          products: page === 1 ? data.results : [...current.products, ...data.results],
          count: data.count,
          hasMore: Boolean(data.next),
        }));
      })
      .catch((loadError) => active && setError(loadError.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [filters, page, search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ visible: 'true', search, category: filters.category });
    // Without a range the shop still works; only the price filter is hidden.
    api(`/api/products/price_range/?${params}`)
      .then((range) => active && setPriceRange(range))
      .catch(() => active && setPriceRange(null));
    return () => { active = false; };
  }, [filters.category, search]);

  // The browser looks for the #section before React has rendered it.
  useEffect(() => {
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }, []);

  function updateFilters(changes) {
    setFilters((current) => ({ ...current, ...changes }));
    setPage(1);
  }

  function clearFilters() {
    updateFilters(NO_FILTERS);
  }

  async function addToCart(product) {
    await api('/api/cart/add/', {
      method: 'POST',
      body: JSON.stringify({ product_id: product.id, quantity: 1, session_id: sessionId }),
    });
    await onCartChange();
  }

  const { products, count, hasMore } = result;
  const popupAds = ads.filter((ad) => ad.placement === 'popup');
  const isFiltered = Object.keys(NO_FILTERS).some((name) => filters[name] !== NO_FILTERS[name]);

  return (
    <main>
      {!search && <HeroSlider />}
      {!search && popupAds.length > 0 && <AdPopup ads={popupAds} />}

      <div className={search ? 'shop is-search' : 'shop'}>
        <section id="categories">
          {search ? (
            <div className="search-heading">
              <h1 className="shop-title">Results for “{search}”</h1>
              <a href="/">Clear search</a>
            </div>
          ) : (
            <>
              <span className="shop-eyebrow">Shop by category</span>
              <h2 className="shop-title">What are you looking for?</h2>
            </>
          )}
          <div className="shop-chips" role="group" aria-label="Filter by category">
            {[{ id: '', name: 'All' }, ...categories].map((item) => (
              <button key={item.id} type="button" aria-pressed={filters.category === item.id} onClick={() => updateFilters({ category: item.id, min_price: '', max_price: '' })}>{item.name}</button>
            ))}
          </div>
        </section>

        <section id="collection">
          <div className="shop-heading">
            <h2 className="visually-hidden">Products</h2>
            <span role="status">{count} {count === 1 ? 'product' : 'products'}</span>
          </div>

          <div className="shop-layout">
            <ProductFilters filters={filters} priceRange={priceRange} onChange={updateFilters} canClear={isFiltered} onClear={clearFilters} />
            <div className="shop-results" aria-busy={loading}>
              {error && <div className="notice notice-error" role="alert">Couldn’t load products: {error}</div>}
              {products.length > 0 && (
                <div className="shop-grid">
                  {products.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
                </div>
              )}
              {!products.length && !error && (
                <div className="shop-empty">
                  {loading ? <p>Loading products…</p> : <><h3>No products found</h3><p>{search ? 'Check the spelling, try a shorter word, or include out of stock products.' : 'Try another category or clear the filters.'}</p></>}
                </div>
              )}
              {hasMore && <button className="shop-more" type="button" disabled={loading} onClick={() => setPage(page + 1)}>{loading ? 'Loading…' : 'Show more products'}</button>}
            </div>
            <AdSidebar ads={ads.filter((ad) => ad.placement === 'sidebar')} onAdd={addToCart} />
          </div>
        </section>
      </div>

      <section className="promise-strip" id="our-story">
        <span>✳ &nbsp; Thoughtfully picked</span><span>✳ &nbsp; Easy, secure checkout</span><span>✳ &nbsp; Pay on delivery</span>
      </section>
    </main>
  );
}
