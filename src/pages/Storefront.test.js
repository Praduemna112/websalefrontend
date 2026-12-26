import { render, screen } from '@testing-library/react';
import Storefront from './Storefront';

const keyboard = { id: 1, name: 'Gaming Keyboard', description: '', price: '70.00', stock: 3, discount_percentage: 0 };
const RESPONSES = [
  ['/price_range/', { min: 70, max: 130, breaks: [100] }],
  ['/api/products/', { results: [keyboard], count: 1, next: null }],
  ['/api/hero-slides/', [{ id: 1, title: 'Hero title', image_url: '/hero/laptop.jpg' }]],
];

beforeEach(() => {
  global.fetch = jest.fn(async (url) => {
    const match = RESPONSES.find(([path]) => url.includes(path));
    return { ok: true, status: 200, text: async () => JSON.stringify(match ? match[1] : []) };
  });
});

test('a search shows results and filters without the hero', async () => {
  window.history.replaceState({}, '', '/?search=keyboard');
  render(<Storefront sessionId="s" onCartChange={() => {}} />);
  expect(await screen.findByText('Gaming Keyboard')).toBeInTheDocument();
  expect(await screen.findByLabelText('Minimum price')).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Results for “keyboard”');
  expect(screen.getByRole('heading', { name: 'Filters' })).toBeInTheDocument();
  expect(screen.queryByLabelText('Featured')).not.toBeInTheDocument();
  expect(global.fetch.mock.calls.some(([url]) => url.includes('/api/products/?') && url.includes('search=keyboard'))).toBe(true);
});

test('the home page keeps the hero', async () => {
  window.history.replaceState({}, '', '/');
  render(<Storefront sessionId="s" onCartChange={() => {}} />);
  expect(await screen.findByText('Hero title')).toBeInTheDocument();
  expect(await screen.findByText('Gaming Keyboard')).toBeInTheDocument();
});
