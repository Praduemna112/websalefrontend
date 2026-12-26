import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import SearchBox from './SearchBox';
import './Header.css';

const NAV_LINKS = [
  { label: 'Shop', href: '/#collection' },
  { label: 'Categories', href: '/#categories' },
  { label: 'Offers', href: '/?offers=1#collection' },
  { label: 'Our story', href: '/#our-story' },
];

function MenuLink({ icon, label, href, highlighted }) {
  return (
    <a className={`profile-menu-item${highlighted ? ' is-highlighted' : ''}`} href={href}>
      <span className="profile-menu-icon"><Icon name={icon} size={16} /></span>
      {label}
      {highlighted && <span className="profile-menu-arrow"><Icon name="arrow" size={15} /></span>}
    </a>
  );
}

function ProfileMenu({ user, onAdminPage, onSignOut }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function closeOutside(event) {
      if (!container.current.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current.focus();
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const name = user && (`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username);

  return (
    <div className="profile" ref={container}>
      <button className="profile-trigger" ref={trigger} type="button" aria-label="Profile" aria-expanded={open} aria-controls="profile-menu" onClick={() => setOpen(!open)}>
        <Icon name="user" size={20} />
      </button>
      {open && (
        <div className="profile-menu" id="profile-menu">
          <div className="profile-menu-heading">
            <span>Websale profile</span>
            <strong>{name || 'Welcome'}</strong>
          </div>
          <nav className="profile-menu-nav" aria-label="Shop sections">
            {NAV_LINKS.map((link) => <a key={link.label} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
          </nav>
          {user ? (
            <>
              {user.is_staff && (onAdminPage
                ? <MenuLink icon="store" label="Switch to store" href="/" highlighted />
                : <MenuLink icon="menu" label="Switch to admin" href="/admin" highlighted />)}
              <MenuLink icon="user" label="Profile settings" href="/account" />
              <button className="profile-menu-item" type="button" onClick={onSignOut}>
                <span className="profile-menu-icon"><Icon name="logout" size={16} /></span>
                Sign out
              </button>
            </>
          ) : (
            <>
              <MenuLink icon="user" label="Sign in" href="/login" highlighted />
              <MenuLink icon="user" label="Create account" href="/register" />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function Header({ user, cartCount, route, onCartOpen, onSignOut }) {
  return (
    <>
      <div className="announcement">Free delivery · Pay cash when your order arrives</div>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="site-brand" href="/">
            <span className="brand-mark"><Icon name="leaf" /></span>
            websale
          </a>
          <nav className="site-nav" aria-label="Main navigation">
            {NAV_LINKS.map((link) => <a key={link.label} href={link.href}>{link.label}</a>)}
          </nav>
          <SearchBox />
          <ProfileMenu user={user} onAdminPage={route === '/admin'} onSignOut={onSignOut} />
          <button className="cart-button" type="button" aria-haspopup="dialog" aria-label={`Cart, ${cartCount} items`} onClick={onCartOpen}>
            <Icon name="bag" size={17} />
            <span className="cart-button-label">Cart</span>
            <span className="cart-button-count">{cartCount}</span>
          </button>
        </div>
      </header>
    </>
  );
}
