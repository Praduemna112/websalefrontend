import { fireEvent, render, screen } from '@testing-library/react';
import Header from './Header';
import CartDrawer from './CartDrawer';

const props = { cartCount: 2, route: '/', onCartOpen: () => {}, onSignOut: () => {} };

test('shows the admin switch only to staff', () => {
  const { unmount } = render(<Header {...props} user={{ username: 'asha', is_staff: true }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Profile' }));
  expect(screen.getByRole('link', { name: /switch to admin/i })).toHaveAttribute('href', '/admin');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByText(/profile settings/i)).not.toBeInTheDocument();
  unmount();

  render(<Header {...props} user={{ username: 'ravi', is_staff: false }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Profile' }));
  expect(screen.getByRole('link', { name: /profile settings/i })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /switch to admin/i })).not.toBeInTheDocument();
});

test('cart button opens the drawer, which shows its contents', () => {
  const onCartOpen = jest.fn();
  render(<Header {...props} user={null} onCartOpen={onCartOpen} />);
  fireEvent.click(screen.getByRole('button', { name: 'Cart, 2 items' }));
  expect(onCartOpen).toHaveBeenCalled();

  // jsdom does not implement modal dialogs.
  HTMLDialogElement.prototype.showModal = jest.fn();
  HTMLDialogElement.prototype.close = jest.fn();
  const onClose = jest.fn();
  render(<CartDrawer cart={{ items: [], total_items: 0 }} sessionId="s" onCartUpdate={() => {}} onClose={onClose} />);
  expect(screen.getByText('Your basket is empty')).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText('Close basket'));
  expect(onClose).toHaveBeenCalled();
});
