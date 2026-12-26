import React from 'react';

const PATHS = {
  leaf: <><path d="M5 19c0-9 5-14 15-14 0 10-5 14-12 14-2 0-3-1-3-3 0-4 4-6 9-7" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M5 21c0-4.500 3-7 7-7s7 2.500 7 7" /></>,
  bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  store: <path d="M4 10v10h16V10M3 10l2-6h14l2 6H3Zm7 10v-5h4v5" />,
  logout: <path d="M10 4H5v16h5M9 12h11m-4-4 4 4-4 4" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
