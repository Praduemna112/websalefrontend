import React, { useState } from 'react';

export default function ProductGallery({ name, photos }) {
  const [selected, setSelected] = useState(0);

  return (
    <div className={`product-gallery${photos.length > 1 ? ' has-thumbnails' : ''}`}>
      {photos.length > 1 && (
        <div className="product-thumbnails" role="group" aria-label="Product photos">
          {photos.map((photo, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Show photo ${index + 1} of ${photos.length}`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              onMouseEnter={() => setSelected(index)}
            >
              <img src={photo} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="product-photo">
        {photos.length ? <img src={photos[selected]} alt={photos.length > 1 ? `${name}, photo ${selected + 1}` : name} /> : <span aria-hidden="true">{name.slice(0, 1)}</span>}
      </div>
    </div>
  );
}
