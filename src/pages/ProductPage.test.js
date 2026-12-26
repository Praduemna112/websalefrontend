import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProductPage from './ProductPage';

const phone = {
  id: 7, name: 'Phone X', brand: 'Acme', category: 1, category_name: 'Electronics', price: '800.00', original_price: '1000.00',
  discount_percentage: 20, stock: 3, description: 'A good phone.', image_url: '/front.jpg', images: [{ id: 1, image_url: '/back.jpg' }],
  specifications: 'RAM: 8 GB\nRatio: 16:9\nWater resistant',
};
let added;

beforeEach(() => {
  added = [];
  global.fetch = jest.fn(async (url, options) => {
    if (url.includes('/cart/add/')) added.push(JSON.parse(options.body));
    if (url.includes('/products/404/')) return { ok: false, status: 404, text: async () => '{"detail":"Not found."}' };
    const body = url.includes('/products/7/') ? phone : { results: [phone, { ...phone, id: 8, name: 'Phone Y' }] };
    return { ok: true, status: 200, text: async () => JSON.stringify(body) };
  });
});

test('shows the details and adds the chosen quantity', async () => {
  const onCartChange = jest.fn();
  render(<ProductPage productId="7" sessionId="s" cart={null} onCartChange={onCartChange} />);
  expect(await screen.findByRole('heading', { level: 1, name: 'Phone X' })).toBeInTheDocument();
  expect(screen.getByText('A good phone.', { selector: '.product-description' })).toBeInTheDocument();
  expect(screen.getByRole('rowheader', { name: 'Ratio' }).nextSibling).toHaveTextContent('16:9');
  expect(screen.getByText('Only 3 left in stock')).toBeInTheDocument();
  expect(screen.getAllByRole('option')).toHaveLength(3);
  expect(await screen.findByRole('link', { name: 'Phone Y' })).toHaveAttribute('href', '/product/8');

  fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
  expect(await screen.findByText(/added to your cart/i)).toBeInTheDocument();
  expect(added).toEqual([{ product_id: 7, quantity: 2, session_id: 's' }]);
  expect(onCartChange).toHaveBeenCalled();
});

test('thumbnails switch the large photo', async () => {
  render(<ProductPage productId="7" sessionId="s" cart={null} onCartChange={() => {}} />);
  expect(await screen.findByAltText('Phone X, photo 1')).toHaveAttribute('src', '/front.jpg');
  fireEvent.click(screen.getByRole('button', { name: 'Show photo 2 of 2' }));
  expect(screen.getByAltText('Phone X, photo 2')).toHaveAttribute('src', '/back.jpg');
});

test('shows and changes the quantity already in the cart', async () => {
  const onCartChange = jest.fn();
  const page = (quantity) => <ProductPage productId="7" sessionId="s" cart={{ items: [{ id: 5, product: { id: 7 }, quantity }] }} onCartChange={onCartChange} />;
  const { rerender } = render(page(2));
  expect(await screen.findByRole('group', { name: 'Quantity in your cart' })).toHaveTextContent('2');
  expect(screen.queryByRole('button', { name: 'Add to cart' })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
  await waitFor(() => expect(onCartChange).toHaveBeenCalledTimes(1));
  expect(global.fetch).toHaveBeenCalledWith('/api/cart/items/5/?session_id=s', expect.objectContaining({ method: 'PUT', body: '{"quantity":3}' }));

  rerender(page(3));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeEnabled());
  expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled();

  rerender(page(1));
  fireEvent.click(screen.getByRole('button', { name: 'Remove from cart' }));
  await waitFor(() => expect(onCartChange).toHaveBeenCalledTimes(2));
  expect(global.fetch).toHaveBeenCalledWith('/api/cart/items/5/?session_id=s', expect.objectContaining({ method: 'DELETE' }));
});

test.each([
  ['adds the product first', { items: [] }, [{ product_id: 7, quantity: 1, session_id: 's' }]],
  ['adds nothing when it is already in the cart', { items: [{ id: 5, product: { id: 7 }, quantity: 1 }] }, []],
])('buy now %s', async (_, cart, expected) => {
  render(<ProductPage productId="7" sessionId="s" cart={cart} onCartChange={() => {}} />);
  // jsdom cannot navigate and reports the attempt as an error.
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  fireEvent.click(await screen.findByRole('button', { name: 'Buy now' }));
  await waitFor(() => expect(consoleError.mock.calls.map(([message]) => String(message)).join()).toContain('navigation'));
  consoleError.mockRestore();
  expect(added).toEqual(expected);
});

test('explains when the product is not available', async () => {
  render(<ProductPage productId="404" sessionId="s" cart={null} onCartChange={() => {}} />);
  expect(await screen.findByText(/couldn’t open this product/i)).toBeInTheDocument();
});
