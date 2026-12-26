import React from 'react';
import './UserAuth.css';

export default function RecoveryLayout({ heading, intro, children }) {
  return (
    <main className="auth-page">
      <section className="auth-showcase" aria-label="Welcome to WebSale">
        <a className="auth-brand" href="/"><span className="auth-brand-icon" aria-hidden="true">W</span>WebSale</a>
        <div className="showcase-content">
          <span className="showcase-kicker"><span /> ACCOUNT RECOVERY</span>
          <h1>Reset your password and get right back in.</h1>
          <p>We’ll email you a private link, so only you can choose a new password.</p>
          <div className="showcase-art" aria-hidden="true">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-star">✳</div>
            <div className="art-card art-card-one"><span className="art-card-dot" /><i /><i /><i /></div>
            <div className="art-card art-card-two"><span className="art-avatar">W</span><span>Back in a snap<br /><small>Safe & secure</small></span><b>✓</b></div>
            <div className="art-card art-card-three"><span className="art-chart"><i /><i /><i /><i /><i /></span><span>Good finds ahead</span></div>
          </div>
        </div>
        <div className="showcase-footer"><span>Thoughtful finds, delivered to your door.</span><span>© WebSale</span></div>
      </section>
      <section className="auth-main">
        <div className="auth-form-wrap">
          <div className="mobile-brand"><span className="auth-brand-icon" aria-hidden="true">W</span>WebSale</div>
          <div className="form-heading">
            <span className="form-eyebrow">RESET PASSWORD</span>
            <h2>{heading}</h2>
            <p>{intro}</p>
          </div>
          {children}
          <div className="auth-switch">Remember your password? <a href="/login">Sign in</a></div>
          <div className="auth-legal"><a href="/">Browse the shop</a> · Pay on delivery at checkout.</div>
        </div>
      </section>
    </main>
  );
}
