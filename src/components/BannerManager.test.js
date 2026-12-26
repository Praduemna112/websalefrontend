import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import BannerManager, { POPUP_ADS, SIDEBAR_ADS } from './BannerManager';

const product = { id: 4, name: 'Keyboard', price: '80.00', original_price: '100.00', discount_percentage: 20, stock: 3, is_active: true, image_url: '' };
const ad = (id, title) => ({ id, title, text: '', image_url: '', sort_order: 0, is_active: true, product: 4, product_detail: product });

test('right side and popup ads are managed separately', async () => {
  const posted = [];
  global.fetch = jest.fn(async (url, options = {}) => {
    if (options.method === 'POST') posted.push(JSON.parse(options.body));
    const body = url.includes('placement=popup') ? [ad(2, 'Old popup'), ad(3, 'New popup')] : [ad(1, 'Side ad')];
    return { ok: true, status: 200, text: async () => JSON.stringify(body) };
  });
  render(
    <>
      <div data-testid="side"><BannerManager config={SIDEBAR_ADS} products={[product]} /></div>
      <div data-testid="popup"><BannerManager config={POPUP_ADS} products={[product]} /></div>
    </>,
  );
  const popup = within(screen.getByTestId('popup'));
  expect(await popup.findByText('New popup')).toBeInTheDocument();
  expect(popup.getAllByRole('row')[1]).toHaveTextContent('New popup');
  expect(popup.queryByText('Side ad')).not.toBeInTheDocument();
  expect(await within(screen.getByTestId('side')).findByText('Side ad')).toBeInTheDocument();

  fireEvent.click(popup.getByRole('button', { name: '+ Add popup ad' }));
  fireEvent.change(popup.getByLabelText(/^product/i), { target: { value: '4' } });
  fireEvent.change(popup.getByLabelText('Title'), { target: { value: 'Big sale' } });
  fireEvent.click(popup.getByRole('button', { name: 'Save' }));
  expect(await popup.findByText('New popup ad added.')).toBeInTheDocument();
  await waitFor(() => expect(posted).toEqual([expect.objectContaining({ placement: 'popup', title: 'Big sale', product: '4' })]));
});
