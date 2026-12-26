import React, { useEffect, useState } from 'react';
import RecoveryLayout from './RecoveryLayout';
import { api, clearAuth, jsonBody } from '../../services/api';

export default function UserResetPassword() {
  const [link] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return { uid: params.get('uid'), token: params.get('token') };
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [doneMessage, setDoneMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasLink = link.uid && link.token;

  // Keep the secret token out of the address bar and browser history.
  useEffect(() => {
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      const result = await api('/api/auth/password-reset/confirm/', { method: 'POST', body: jsonBody({ ...link, new_password: password }) });
      clearAuth();
      setDoneMessage(result.detail);
    } catch (confirmError) {
      setError(confirmError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <RecoveryLayout heading="Choose a new password" intro="Use at least 8 characters, and not only numbers.">
      {doneMessage ? (
        <div className="auth-form">
          <p className="auth-notice" role="status">{doneMessage}</p>
          <a href="/login" className="auth-submit" style={{ textDecoration: 'none', marginTop: '16px' }}>Sign in <span aria-hidden="true">→</span></a>
        </div>
      ) : hasLink ? (
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="reset-password">New password</label>
          <input id="reset-password" type="password" autoComplete="new-password" minLength="8" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <label htmlFor="reset-confirm-password">Confirm new password</label>
          <input id="reset-confirm-password" type="password" autoComplete="new-password" minLength="8" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save new password'} <span aria-hidden="true">→</span>
          </button>
          {error && <p className="auth-notice error" role="alert">{error} <a href="/forgot-password">Request a new link</a></p>}
        </form>
      ) : (
        <div className="auth-form">
          <p className="auth-notice error" role="alert">This reset link is incomplete. <a href="/forgot-password">Request a new link</a></p>
        </div>
      )}
    </RecoveryLayout>
  );
}
