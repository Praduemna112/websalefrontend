import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProductPhotos from './ProductPhotos';

const props = { productId: 7, newPhotos: ['data:image/webp;base64,AAAA'], onBusy: () => {} };

beforeEach(() => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const body = url.endsWith('/make-main/')
      ? { image_url: '/back.jpg', images: [{ id: 1, image_url: '/front.jpg' }] }
      : { images: [{ id: 1, image_url: '/back.jpg' }] };
    return { ok: true, status: 200, text: async () => (options.method === 'DELETE' ? '' : JSON.stringify(body)) };
  });
});

test('makes a saved photo the main one, deletes it, and removes a waiting one', async () => {
  const onMainChange = jest.fn();
  const onNewPhotos = jest.fn();
  render(<ProductPhotos {...props} onMainChange={onMainChange} onNewPhotos={onNewPhotos} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Make main' }));
  await waitFor(() => expect(onMainChange).toHaveBeenCalledWith('/back.jpg'));
  expect(screen.getByAltText('Extra 1')).toHaveAttribute('src', '/front.jpg');

  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  expect(onNewPhotos).toHaveBeenCalledWith([]);

  window.confirm = () => true;
  await waitFor(() => expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(screen.queryByAltText('Extra 1')).not.toBeInTheDocument());
});

test('refuses more than eight photos', async () => {
  const onNewPhotos = jest.fn();
  render(<ProductPhotos {...props} onMainChange={() => {}} onNewPhotos={onNewPhotos} />);
  await screen.findByAltText('Extra 1');
  const files = Array.from({ length: 7 }, () => new File(['x'], 'a.png', { type: 'image/png' }));
  fireEvent.change(screen.getByLabelText(/more photos/i), { target: { files } });
  expect(screen.getByRole('alert')).toHaveTextContent('at most 8');
  expect(onNewPhotos).not.toHaveBeenCalled();
});
