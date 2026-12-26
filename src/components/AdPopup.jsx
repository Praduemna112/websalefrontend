import React, { useEffect, useRef, useState } from 'react';
import { money } from '../services/money';
import Icon from './Icon';
import './AdPopup.css';

const SEEN_KEY = 'websale-ads-seen';
const MAX_ADS = 5;

// The class names say "deal" because ad blockers hide elements named "ad-...".
// Shown once per visit: sessionStorage is emptied when the browser tab is closed.
export default function AdPopup({ ads }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(() => !sessionStorage.getItem(SEEN_KEY));

  useEffect(() => {
    if (!open) return undefined;
    const element = dialog.current;
    element.showModal();
    // A hidden modal would still block every click on the page.
    if (getComputedStyle(element).display === 'none') {
      setOpen(false);
      return () => element.close();
    }
    sessionStorage.setItem(SEEN_KEY, '1');
    return () => element.close();
  }, [open]);

  if (!open) return null;
  const close = () => setOpen(false);
  const newest = [...ads].sort((a, b) => b.id - a.id).slice(0, MAX_ADS);
  return (
    <dialog
      className="deal-popup"
      ref={dialog}
      aria-labelledby="deal-popup-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className="deal-popup-panel">
        <div className="deal-popup-header">
          <h2 id="deal-popup-title">Latest offers</h2>
          <button type="button" aria-label="Close offers" onClick={close}><Icon name="close" /></button>
        </div>
        <div className={`deal-collage has-${newest.length}`}>
          {newest.map((ad) => {
            const product = ad.product_detail;
            const image = ad.image_url || product.image_url;
            return (
              <a key={ad.id} href={`/product/${product.id}`}>
                <span className="deal-collage-image">{image ? <img src={image} alt="" /> : product.name.slice(0, 1)}</span>
                {product.discount_percentage > 0 && <span className="deal-collage-discount">−{product.discount_percentage}%</span>}
                <span className="deal-collage-text">
                  <strong>{ad.title}</strong>
                  <span>{money(product.price)} {product.discount_percentage > 0 && <del>{money(product.original_price)}</del>}</span>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
