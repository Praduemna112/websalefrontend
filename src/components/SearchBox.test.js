import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SearchBox from './SearchBox';

const SUGGESTIONS = {
  '': [{ text: 'Electronics', search: '', category: 5 }, { text: 'yoga mat', search: 'yoga mat', category: null }],
  laptop: [
    { text: 'laptop under 50000', search: 'laptop under 50000', category: null },
    { text: 'laptop in Electronics', search: 'laptop', category: 5 },
  ],
};

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  global.fetch = jest.fn(async (url) => {
    const search = new URL(url, 'http://x').searchParams.get('search');
    return { ok: true, status: 200, text: async () => JSON.stringify(SUGGESTIONS[search] || []) };
  });
});

test('suggests searches, with the untyped part in bold', async () => {
  render(<SearchBox />);
  const input = screen.getByRole('combobox');
  expect(global.fetch).not.toHaveBeenCalled();
  fireEvent.focus(input);
  expect(await screen.findByRole('option', { name: 'Electronics' })).toHaveAttribute('href', '/?category=5#collection');

  fireEvent.change(input, { target: { value: 'laptop' } });
  const option = await screen.findByRole('option', { name: 'laptop under 50000' });
  expect(option).toHaveAttribute('href', '/?search=laptop+under+50000');
  expect(screen.getByText('under 50000').tagName).toBe('STRONG');
  expect(screen.getByRole('option', { name: 'laptop in Electronics' })).toHaveAttribute('href', '/?search=laptop&category=5');
  expect(screen.queryByRole('option', { name: 'yoga mat' })).not.toBeInTheDocument();
});

test('supports the arrow keys and Escape', async () => {
  render(<SearchBox />);
  const input = screen.getByRole('combobox');
  fireEvent.focus(input);
  await screen.findByRole('option', { name: 'Electronics' });
  fireEvent.keyDown(input, { key: 'ArrowDown' });
  expect(screen.getByRole('option', { name: 'Electronics' })).toHaveAttribute('aria-selected', 'true');
  fireEvent.keyDown(input, { key: 'ArrowUp' });
  fireEvent.keyDown(input, { key: 'ArrowUp' });
  expect(screen.getByRole('option', { name: 'yoga mat' })).toHaveAttribute('aria-selected', 'true');
  fireEvent.keyDown(input, { key: 'Escape' });
  await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
});

test('copes with special characters and says when nothing matches', async () => {
  render(<SearchBox />);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'c++ (' } });
  expect(await screen.findByText('Nothing available for “c++ (”.')).toBeInTheDocument();
});
