import React, { useState } from 'react';
import PriceFilter from './PriceFilter';

export const NO_FILTERS = { category: '', ordering: 'newest', min_price: '', max_price: '', discount: '', include_sold_out: false };

const DISCOUNTS = [
  ['', 'All products'],
  ['any', 'Any discount'],
  ['10', '10% off or more'],
  ['25', '25% off or more'],
  ['35', '35% off or more'],
  ['50', '50% off or more'],
];

export function filterParams({ discount, include_sold_out: includeSoldOut, ...rest }) {
  const params = { ...rest };
  if (discount === 'any') params.on_sale = 'true';
  else if (discount) params.min_discount = discount;
  if (!includeSoldOut) params.in_stock = 'true';
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value));
}

export default function ProductFilters({ filters, priceRange, onChange, canClear, onClear }) {
  const [open, setOpen] = useState(false);

  return (
    <section className={`filter-panel${open ? ' is-open' : ''}`} aria-labelledby="filter-heading">
      <div className="filter-heading">
        <h2 id="filter-heading">Filters</h2>
        {canClear && <button className="filter-clear" type="button" onClick={onClear}>Clear all</button>}
        <button className="filter-toggle" type="button" aria-expanded={open} aria-controls="filter-groups" onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button>
      </div>

      <div className="filter-groups" id="filter-groups">
        <div className="filter-group">
          <label className="filter-title" htmlFor="filter-sort">Sort by</label>
          <select id="filter-sort" value={filters.ordering} onChange={(event) => onChange({ ordering: event.target.value })}>
            <option value="newest">Newest</option>
            <option value="price_low">Price: low to high</option>
            <option value="price_high">Price: high to low</option>
            <option value="discount">Biggest discount</option>
          </select>
        </div>

        {priceRange && <PriceFilter range={priceRange} minPrice={filters.min_price} maxPrice={filters.max_price} onChange={onChange} />}

        <fieldset className="filter-group">
          <legend className="filter-title">Discount</legend>
          {DISCOUNTS.map(([value, label]) => (
            <label key={value}><input type="radio" name="discount" checked={filters.discount === value} onChange={() => onChange({ discount: value })} /> {label}</label>
          ))}
        </fieldset>

        <fieldset className="filter-group">
          <legend className="filter-title">Availability</legend>
          <label><input type="checkbox" checked={filters.include_sold_out} onChange={(event) => onChange({ include_sold_out: event.target.checked })} /> Include out of stock</label>
        </fieldset>
      </div>
    </section>
  );
}
