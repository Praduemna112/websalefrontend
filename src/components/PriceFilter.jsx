import React, { useEffect, useRef, useState } from 'react';

const APPLY_DELAY = 400;

function rupees(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function priceBands(breaks) {
  if (!breaks.length) return [];
  return [
    { label: `Up to ${rupees(breaks[0])}`, min_price: '', max_price: String(breaks[0]) },
    ...breaks.slice(1).map((to, index) => ({
      label: `${rupees(breaks[index])} – ${rupees(to)}`,
      min_price: String(breaks[index]),
      max_price: String(to),
    })),
    { label: `Over ${rupees(breaks[breaks.length - 1])}`, min_price: String(breaks[breaks.length - 1]), max_price: '' },
  ];
}

// An empty min_price or max_price means that end of the range is open.
export default function PriceFilter({ range, minPrice, maxPrice, onChange }) {
  // The handles' position while dragging, before it is applied.
  const [draft, setDraft] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    setDraft(null);
    return () => clearTimeout(timer.current);
  }, [minPrice, maxPrice, range]);

  const lowest = Math.floor(Number(range.min));
  const highest = Math.ceil(Number(range.max));
  if (range.min === null || lowest >= highest) return null;

  const [low, high] = draft || [
    minPrice === '' ? lowest : Number(minPrice),
    maxPrice === '' ? highest : Number(maxPrice),
  ];
  const percent = (value) => ((value - lowest) / (highest - lowest)) * 100;

  function move(nextLow, nextHigh) {
    setDraft([nextLow, nextHigh]);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange({
      min_price: nextLow <= lowest ? '' : String(nextLow),
      max_price: nextHigh >= highest ? '' : String(nextHigh),
    }), APPLY_DELAY);
  }

  const slider = { min: lowest, max: highest, step: 1 };
  return (
    <fieldset className="filter-group">
      <legend className="filter-title">Price</legend>
      <output className="price-value">{rupees(low)} – {rupees(high)}</output>
      <div className="price-slider" style={{ '--from': `${percent(low)}%`, '--to': `${percent(high)}%` }}>
        <input
          type="range"
          {...slider}
          aria-label="Minimum price"
          aria-valuetext={rupees(low)}
          value={low}
          // Near the right end the two handles overlap, and only this one can still move.
          style={{ zIndex: percent(low) > 90 ? 2 : undefined }}
          onChange={(event) => move(Math.min(Number(event.target.value), high), high)}
        />
        <input
          type="range"
          {...slider}
          aria-label="Maximum price"
          aria-valuetext={rupees(high)}
          value={high}
          onChange={(event) => move(low, Math.max(Number(event.target.value), low))}
        />
      </div>
      {priceBands(range.breaks).map((band) => {
        const selected = band.min_price === minPrice && band.max_price === maxPrice;
        return (
          <button
            className="price-band"
            key={band.label}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? { min_price: '', max_price: '' } : { min_price: band.min_price, max_price: band.max_price })}
          >
            {band.label}
          </button>
        );
      })}
    </fieldset>
  );
}
