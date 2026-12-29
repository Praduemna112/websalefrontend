import React, { useCallback, useEffect, useState } from 'react';
import { api, jsonBody } from '../services/api';
import { IMAGE_TYPES, readImage } from '../services/readImage';

export const HERO_BANNERS = {
  path: '/api/hero-slides/',
  noun: 'slide',
  eyebrow: 'HOMEPAGE SLIDER',
  heading: 'Hero slides',
  imageRequired: true,
  fields: [
    { name: 'eyebrow', label: 'Small heading', maxLength: 80 },
    { name: 'button_label', label: 'Button text', maxLength: 40 },
    { name: 'title', label: 'Title (press Enter for a second line)', maxLength: 120, rows: 2, required: true },
    { name: 'text', label: 'Description', maxLength: 255, rows: 2 },
    { name: 'button_link', label: 'Button link (e.g. #collection or /?offers=1#collection)', maxLength: 500 },
  ],
  empty: { eyebrow: '', title: '', text: '', button_label: 'Shop now', button_link: '#collection' },
};

export const SIDEBAR_ADS = {
  path: '/api/advertisements/',
  listQuery: '?placement=sidebar',
  noun: 'right side ad',
  eyebrow: 'MAIN PAGE',
  heading: 'Right side ads',
  help: 'Shown on the right side of the main page.',
  hasProduct: true,
  fields: [
    { name: 'label', label: 'Small heading (e.g. Limited time)', maxLength: 60 },
    { name: 'title', label: 'Title', maxLength: 120, required: true },
    { name: 'text', label: 'Description', maxLength: 255, rows: 2 },
  ],
  empty: { placement: 'sidebar', label: 'Limited time', title: '', text: '', product: '' },
};

export const POPUP_ADS = {
  ...SIDEBAR_ADS,
  listQuery: '?placement=popup',
  noun: 'popup ad',
  eyebrow: 'WHEN THE WEBSITE OPENS',
  heading: 'Popup ads',
  help: 'Shown in the popup collage. The 5 newest live ads appear, newest first.',
  newestFirst: true,
  fields: [{ name: 'title', label: 'Title', maxLength: 120, required: true }],
  empty: { placement: 'popup', title: '', product: '' },
};

function isDiscounted(product) {
  return Number(product.original_price) > Number(product.price);
}

export default function BannerManager({ config, products = [] }) {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const list = await api(`${config.path}${config.listQuery || ''}`);
    setItems(config.newestFirst ? list.sort((a, b) => b.id - a.id) : list);
  }, [config]);

  useEffect(() => {
    load().catch((loadError) => setError(loadError.message));
  }, [load]);

  async function run(action, successMessage) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      if (successMessage) setNotice(successMessage);
      return true;
    } catch (actionError) {
      setError(actionError.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function startForm(item) {
    setError('');
    setNotice('');
    setForm(item
      ? { ...item }
      : { ...config.empty, image_url: '', is_active: true, sort_order: Math.max(-1, ...items.map((entry) => entry.sort_order)) + 1 });
  }

  function update(name, value) {
    setForm((current) => current && ({ ...current, [name]: value }));
  }

  async function save(event) {
    event.preventDefault();
    if (config.imageRequired && !form.image_url) {
      setError('Add an image for this slide.');
      return;
    }
    const { id, product_detail, ...payload } = form;
    const saved = await run(async () => {
      await api(id ? `${config.path}${id}/` : config.path, {
        method: id ? 'PATCH' : 'POST',
        body: jsonBody({ ...payload, sort_order: Number(form.sort_order) }),
      });
      await load();
    }, id ? 'Changes saved.' : `New ${config.noun} added.`);
    if (saved) setForm(null);
  }

  function toggle(item) {
    run(async () => {
      await api(`${config.path}${item.id}/`, { method: 'PATCH', body: jsonBody({ is_active: !item.is_active }) });
      await load();
    });
  }

  function remove(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    if (form?.id === item.id) setForm(null);
    run(async () => {
      await api(`${config.path}${item.id}/`, { method: 'DELETE' });
      await load();
    }, `“${item.title}” deleted.`);
  }

  const uploaded = /^(data:|\/api\/media\/)/.test(form?.image_url || '');
  const previewImage = form && (form.image_url
    || products.find((product) => product.id === Number(form.product))?.image_url);

  return (
    <section className="admin-panel">
      <div className="panel-heading panel-heading-row">
        <div><span className="eyebrow">{config.eyebrow}</span><h3>{config.heading} <small>({items?.length || 0})</small></h3>{config.help && <p className="table-subtext">{config.help}</p>}</div>
        <button className="button button-primary" type="button" disabled={!items} onClick={() => startForm(null)}>+ Add {config.noun}</button>
      </div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {notice && <div className="notice notice-success" role="status">{notice}</div>}

      {form && (
        <form className="admin-form" onSubmit={save}>
          <div className="panel-heading"><h3>{form.id ? `Edit ${config.noun}` : `New ${config.noun}`}</h3></div>
          <div className="form-grid">
            {config.hasProduct && (
              <label className="field full-field">
                Product (only products with a discount are listed)
                <select required value={form.product} onChange={(event) => update('product', event.target.value)}>
                  <option value="">Choose a product</option>
                  {products.filter((product) => isDiscounted(product) || product.id === Number(form.product)).map((product) => (
                    <option key={product.id} value={product.id}>{product.name} (−{product.discount_percentage}%, {product.stock} in stock)</option>
                  ))}
                </select>
              </label>
            )}
            {config.fields.map(({ name, label, rows, ...inputProps }) => {
              const Input = rows ? 'textarea' : 'input';
              return (
                <label className={`field${rows ? ' full-field' : ''}`} key={name}>
                  {label}
                  <Input {...inputProps} rows={rows} value={form[name]} onChange={(event) => update(name, event.target.value)} />
                </label>
              );
            })}
            {!config.newestFirst && <label className="field">Position (0 comes first)<input required type="number" min="0" step="1" value={form.sort_order} onChange={(event) => update('sort_order', event.target.value)} /></label>}
            <label className="field">
              Upload image
              <input
                type="file"
                accept={IMAGE_TYPES.join(',')}
                onChange={(event) => {
                  const file = event.target.files[0];
                  if (file) run(async () => update('image_url', await readImage(file)));
                }}
              />
            </label>
            <label className="field">
              Or image URL{config.hasProduct ? ' (leave empty to use the product image)' : ''}
              <input value={uploaded ? '' : form.image_url} placeholder={uploaded ? 'Using the uploaded image' : 'https://example.com/image.jpg'} onChange={(event) => update('image_url', event.target.value)} />
            </label>
            {previewImage && (
              <div className="banner-preview">
                <img src={previewImage} alt="Preview" />
                {config.hasProduct && form.image_url && <button className="text-link" type="button" onClick={() => update('image_url', '')}>Use product image</button>}
              </div>
            )}
            <label className="checkbox-field"><input type="checkbox" checked={form.is_active} onChange={(event) => update('is_active', event.target.checked)} /> Visible in the shop</label>
          </div>
          <div className="form-actions">
            <button className="button button-primary" disabled={busy} type="submit">{busy ? 'Please wait…' : 'Save'}</button>
            <button className="button button-outline" type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="table-scroll">
        <table className="admin-table">
          <thead><tr><th>Image</th><th>Title</th>{config.hasProduct && <th>Product</th>}{!config.newestFirst && <th>Position</th>}<th>Visibility</th><th>Actions</th></tr></thead>
          <tbody>
            {(items || []).map((item) => (
              <tr key={item.id}>
                <td><img className="banner-thumb" src={item.image_url || item.product_detail?.image_url || undefined} alt="" /></td>
                <td><strong>{item.title}</strong><div className="table-subtext">{item.text}</div></td>
                {config.hasProduct && (
                  <td>
                    <strong>{item.product_detail.name}</strong>
                    <div className="table-subtext">{item.product_detail.discount_percentage > 0 ? `−${item.product_detail.discount_percentage}%` : 'No discount'}</div>
                    {item.product_detail.stock === 0 && <div className="table-subtext danger-text">Sold out, so not shown</div>}
                    {!item.product_detail.is_active && <div className="table-subtext danger-text">Product hidden, so not shown</div>}
                  </td>
                )}
                {!config.newestFirst && <td>{item.sort_order}</td>}
                <td><button className={`status-pill status-pill-button ${item.is_active ? 'status-confirmed' : 'status-cancelled'}`} type="button" disabled={busy} title="Click to show or hide" onClick={() => toggle(item)}>{item.is_active ? 'Live' : 'Hidden'}</button></td>
                <td><div className="table-actions"><button type="button" onClick={() => startForm(item)}>Edit</button><button className="danger-text" type="button" disabled={busy} onClick={() => remove(item)}>Delete</button></div></td>
              </tr>
            ))}
            {!items?.length && <tr><td colSpan="6">{items ? `No ${config.noun}s yet.` : error ? 'Could not load.' : 'Loading…'}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
