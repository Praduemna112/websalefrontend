import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('renders the login page with forgot password link', () => {
  window.history.replaceState({}, '', '/login');
  render(<App />);
  expect(screen.getByRole('heading', { name: /sign in to your account/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /forgot password\?/i })).toBeInTheDocument();
});

test('renders the forgot password page at /forgot-password', () => {
  window.history.replaceState({}, '', '/forgot-password');
  render(<App />);
  expect(screen.getByRole('heading', { name: /forgot password/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
  expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument();
});

test('reset page sends the emailed token and removes it from the address bar', async () => {
  window.history.replaceState({}, '', '/reset-password?uid=MQ&token=abc-123');
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, text: async () => '{"detail":"Password changed."}' });
  render(<App />);
  expect(window.location.search).toBe('');
  fireEvent.change(screen.getByLabelText(/^new password/i), { target: { value: 'Strong847!x' } });
  fireEvent.change(screen.getByLabelText(/confirm new password/i), { target: { value: 'Strong847!x' } });
  fireEvent.click(screen.getByRole('button', { name: /save new password/i }));
  expect(await screen.findByText('Password changed.')).toBeInTheDocument();
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toBe('/api/auth/password-reset/confirm/');
  expect(JSON.parse(options.body)).toEqual({ uid: 'MQ', token: 'abc-123', new_password: 'Strong847!x' });
});

test('reset page without a token offers a new link', () => {
  window.history.replaceState({}, '', '/reset-password');
  render(<App />);
  expect(screen.getByRole('link', { name: /request a new link/i })).toHaveAttribute('href', '/forgot-password');
});

test('renders the registration page at /register', () => {
  window.history.replaceState({}, '', '/register');
  render(<App />);
  expect(screen.getByRole('heading', { name: /create your account/i })).toBeInTheDocument();
});
