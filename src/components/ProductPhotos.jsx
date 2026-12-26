import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { IMAGE_TYPES, readImage } from '../services/readImage';

export const MAX_EXTRA_PHOTOS = 8;

/**
 * Extra photos in the admin product form. New photos wait in `newPhotos` until the
 * product is saved. Deleting a saved photo or making it the main one happens at once.
 */
export default function ProductPhotos({ productId, newPhotos, onNewPhotos, onMainChange, onBusy }) {
  const [saved, setSaved] = useState([]);
  const [ready, setReady] = useState(!productId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!productId) return undefined;
    let active = true;
    api(`/api/products/${productId}/`)
      .then((product) => { if (active) { setSaved(product.images); setReady(true); } })
      .catch((loadError) => active && setError(loadError.message));
    return () => { active = false; };
  }, [productId]);

  async function run(action) {
    setBusy(true);
    onBusy(true);
    setError('');
    try {
      await action();
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  function addFiles(files) {
    if (!files.length) return;
    if (saved.length + newPhotos.length + files.length > MAX_EXTRA_PHOTOS) {
      setError(`A product can have at most ${MAX_EXTRA_PHOTOS} extra photos.`);
      return;
    }
    run(async () => onNewPhotos([...newPhotos, ...await Promise.all(files.map(readImage))]));
  }

  function remove(photo) {
    if (!window.confirm('Delete this photo?')) return;
    run(async () => {
      await api(`/api/products/${productId}/images/${photo.id}/`, { method: 'DELETE' });
      setSaved((current) => current.filter(({ id }) => id !== photo.id));
    });
  }

  function makeMain(photo) {
    run(async () => {
      const product = await api(`/api/products/${productId}/images/${photo.id}/make-main/`, { method: 'POST' });
      setSaved(product.images);
      onMainChange(product.image_url);
    });
  }

  return (
    <div className="field full-field">
      <label htmlFor="extra-photos">More photos (optional, up to {MAX_EXTRA_PHOTOS}; you can choose several at once)</label>
      <input
        id="extra-photos"
        type="file"
        multiple
        accept={IMAGE_TYPES.join(',')}
        disabled={busy || !ready}
        onChange={(event) => { addFiles([...event.target.files]); event.target.value = ''; }}
      />
      {error && <span className="danger-text" role="alert">{error}</span>}
      {(saved.length > 0 || newPhotos.length > 0) && (
        <ul className="photo-list">
          {saved.map((photo, index) => (
            <li key={photo.id}>
              <img src={photo.image_url} alt={`Extra ${index + 1}`} />
              <button type="button" disabled={busy} onClick={() => makeMain(photo)}>Make main</button>
              <button className="danger-text" type="button" disabled={busy} onClick={() => remove(photo)}>Delete</button>
            </li>
          ))}
          {newPhotos.map((photo, index) => (
            <li key={`new-${index}`}>
              <img src={photo} alt={`New ${index + 1}`} />
              <span>Added when you save</span>
              <button className="danger-text" type="button" disabled={busy} onClick={() => onNewPhotos(newPhotos.filter((_, position) => position !== index))}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
