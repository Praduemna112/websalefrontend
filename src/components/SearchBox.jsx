import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import Icon from './Icon';
import './SearchBox.css';

const TYPING_DELAY = 200;

function suggestionUrl({ search, category, product }) {
  if (product) return `/product/${product}`;
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  return `/?${params}${search ? '' : '#collection'}`;
}

// Shows what the customer typed in normal weight and the rest in bold.
function SuggestionText({ text, words }) {
  if (!words.length) return text;
  // \b: only the start of a word counts, not the same letters in the middle of one.
  const pattern = words.map((word) => (/^\w/.test(word) ? '\\b' : '') + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return text.split(new RegExp(`(${pattern})`, 'i')).map((part, index) => (
    // split() puts the captured, typed parts at the odd positions.
    index % 2 ? part : part && <strong key={index}>{part}</strong>
  ));
}

export default function SearchBox() {
  const [text, setText] = useState(() => new URLSearchParams(window.location.search).get('search') || '');
  const [open, setOpen] = useState(false);
  // The suggestions, and the text they are for. null until the first answer.
  const [found, setFound] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const container = useRef(null);
  const query = text.trim();

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ visible: 'true', in_stock: 'true', search: query });
      api(`/api/products/suggestions/?${params}`)
        .then((suggestions) => active && setFound({ query, suggestions }))
        // Suggestions are optional: pressing Enter still searches.
        .catch(() => active && setFound(null));
    }, query ? TYPING_DELAY : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [open, query]);

  const suggestions = found?.suggestions || [];
  const words = found?.query.split(/\s+/).filter(Boolean) || [];
  const links = suggestions.map(suggestionUrl);

  function handleKeyDown(event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (!links.length) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // -1 is the text box itself, before the first row.
      setActiveIndex((current) => ((current + 1 + step + links.length + 1) % (links.length + 1)) - 1);
    } else if (event.key === 'Enter' && open && links[activeIndex]) {
      event.preventDefault();
      window.location.assign(links[activeIndex]);
    }
  }

  return (
    <form
      className="header-search"
      role="search"
      action="/"
      method="get"
      ref={container}
      onBlur={(event) => !container.current.contains(event.relatedTarget) && setOpen(false)}
    >
      <button type="submit" aria-label="Search"><Icon name="search" size={16} /></button>
      <input
        type="search"
        name="search"
        autoComplete="off"
        role="combobox"
        aria-label="Search for products"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls="search-options"
        aria-activedescendant={open && links[activeIndex] ? `search-option-${activeIndex}` : undefined}
        placeholder="Search for products"
        value={text}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(event) => { setText(event.target.value); setActiveIndex(-1); setOpen(true); }}
        onKeyDown={handleKeyDown}
      />
      {open && (
        // Keeps focus in the text box while a row is being clicked.
        <div className="search-options" id="search-options" role="listbox" aria-label="Search suggestions" onMouseDown={(event) => event.preventDefault()}>
          {suggestions.map((suggestion, index) => (
            <a
              key={suggestion.text}
              id={`search-option-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              href={links[index]}
              tabIndex={-1}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <Icon name="search" size={15} />
              <span><SuggestionText text={suggestion.text} words={words} /></span>
            </a>
          ))}
          {query && found?.query === query && !suggestions.length && <p>Nothing available for “{query}”.</p>}
        </div>
      )}
    </form>
  );
}
