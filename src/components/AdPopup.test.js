import { fireEvent, render, screen } from '@testing-library/react';
import AdPopup from './AdPopup';

const ads = [1, 2, 3, 4, 5, 6].map((id) => ({
  id, title: `Offer ${id}`, image_url: '', product_detail: { id: id + 10, name: 'Phone', price: '80.00', original_price: '100.00', discount_percentage: 20 },
}));

beforeEach(() => {
  sessionStorage.clear();
  // jsdom has no native dialog.
  HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
  HTMLDialogElement.prototype.close = function close() { this.open = false; };
});

test('shows the five newest ads, newest first, once per visit', () => {
  const { unmount } = render(<AdPopup ads={ads} />);
  const links = screen.getAllByRole('link');
  expect(links).toHaveLength(5);
  expect(links[0]).toHaveTextContent('Offer 6');
  expect(links[0]).toHaveAttribute('href', '/product/16');
  fireEvent.click(screen.getByRole('button', { name: 'Close offers' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  unmount();
  render(<AdPopup ads={ads} />);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
