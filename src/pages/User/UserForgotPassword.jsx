import React, { useState } from 'react';
import RecoveryLayout from './RecoveryLayout';
import { api, jsonBody } from '../../services/api';

export default function UserForgotPassword() {
  const [email, setEmail] = useState('');
  const [sentMessage, setSentMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const result = await api('/api/auth/password-reset/', { method: 'POST', body: jsonBody({ email: email.trim() }) });
      setSentMessage(result.detail);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <RecoveryLayout heading="Forgot password" intro="Enter your email and we’ll send you a link to choose a new password.">
      {sentMessage ? (
        <div className="auth-form">
          <p className="auth-notice" role="status">{sentMessage} It works for one hour. Check your spam folder if you can’t find it.</p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="forgot-email">Email address</label>
          <input id="forgot-email" name="email" type="email" placeholder="Enter your registered email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending link…' : 'Email me a reset link'} <span aria-hidden="true">→</span>
          </button>
          {error && <p className="auth-notice error" role="alert">{error}</p>}
        </form>
      )}
    </RecoveryLayout>
  );
}
