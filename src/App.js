import React, { useCallback, useEffect, useState } from 'react';
import './Store.css';
import { api, getCartSessionId, getStoredUser, clearAuth, storeAuth } from './services/api';
import Header from './components/Header';
import CartDrawer from './components/CartDrawer';
import Userlogin from './pages/User/Userlogin';
import UserRegister from './pages/User/UserRegister';
import UserForgotPassword from './pages/User/UserForgotPassword';
import UserResetPassword from './pages/User/UserResetPassword';
import Storefront from './pages/Storefront';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/Cart';
import CheckoutPage from './pages/Checkout';
import AccountPage from './pages/Account';
import AdminPage from './pages/Admin';

function App() {
  const [user, setUser] = useState(getStoredUser);
  const [cart, setCart] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [appError, setAppError] = useState('');
  const sessionId = getCartSessionId();
  const route = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const isAuthPage = route === '/login' || route === '/register' || route === '/forgot-password' || route === '/reset-password';
  const productId = route.match(/^\/product\/(\d+)$/)?.[1];
  const userId = user?.id;

  const refreshCart = useCallback(async () => {
    try {
      setCart(await api(`/api/cart/?session_id=${encodeURIComponent(sessionId)}`));
      setAppError('');
    } catch (error) {
      setAppError(error.message);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!isAuthPage) refreshCart();
  }, [refreshCart, isAuthPage]);

  useEffect(() => {
    if (route !== '/admin' || !userId) return;
    api('/api/auth/profile/')
      .then((currentUser) => {
        storeAuth({ user: currentUser, token: localStorage.getItem('websale-token') });
        setUser(currentUser);
      })
      .catch((error) => setAppError(error.message));
  }, [route, userId]);

  function openCart() {
    // These pages already show the cart, so use the full page instead of a second copy.
    if (route === '/cart' || route === '/checkout') window.location.assign('/cart');
    else setCartOpen(true);
  }

  function signOut() {
    clearAuth();
    setUser(null);
    window.location.assign('/');
  }

  function authComplete(data) {
    storeAuth(data);
    setUser(data?.user || null);
    const next = new URLSearchParams(window.location.search).get('next');
    window.location.assign(next || (data?.user?.is_staff ? '/admin' : '/account'));
  }

  let page;
  if (route === '/login') {
    page = <Userlogin onSuccess={authComplete} />;
  } else if (route === '/register') {
    page = <UserRegister onSuccess={authComplete} />;
  } else if (route === '/forgot-password') {
    page = <UserForgotPassword />;
  } else if (route === '/reset-password') {
    page = <UserResetPassword />;
  } else if (productId) {
    page = <ProductPage productId={productId} sessionId={sessionId} cart={cart} onCartChange={refreshCart} />;
  } else if (route === '/cart') {
    page = <CartPage sessionId={sessionId} onCartChange={refreshCart} />;
  } else if (route === '/checkout') {
    page = <CheckoutPage sessionId={sessionId} />;
  } else if (route === '/account') {
    page = user
      ? <AccountPage user={user} onProfileChange={(updatedUser) => {
        storeAuth({ user: updatedUser, token: localStorage.getItem('websale-token') });
        setUser(updatedUser);
      }} />
      : <SignInPrompt />;
  } else if (route === '/admin') {
    page = user?.is_staff
      ? <AdminPage currentUserId={user.id} isSuperuser={user.is_superuser} />
      : <SignInPrompt adminOnly />;
  } else {
    page = <Storefront sessionId={sessionId} onCartChange={refreshCart} />;
  }

  return (
    <>
      {!isAuthPage && (
        <Header user={user} cartCount={cart?.total_items || 0} route={route} onCartOpen={openCart} onSignOut={signOut} />
      )}
      {appError && !isAuthPage && (
        <div className="app-alert" role="alert">
          Could not reach the store API: {appError}. Start Django on port 8000 and refresh.
        </div>
      )}
      {page}
      {cartOpen && (
        <CartDrawer cart={cart} sessionId={sessionId} onCartUpdate={setCart} onClose={() => setCartOpen(false)} />
      )}
      {!isAuthPage && <footer className="site-footer">Thoughtful finds, delivered to your door.</footer>}
    </>
  );
}

function SignInPrompt({ adminOnly = false }) {
  return (
    <main className="narrow-page empty-state">
      <span className="eyebrow">{adminOnly ? 'STAFF ACCESS' : 'YOUR ACCOUNT'}</span>
      <h1>{adminOnly ? 'Sign in with a staff account' : 'Sign in to continue'}</h1>
      <p>{adminOnly ? 'Store administration is available to staff accounts only.' : 'Sign in to view your account, orders, and checkout.'}</p>
      <a className="button button-primary" href={`/login?next=${encodeURIComponent(window.location.pathname)}`}>Sign in</a>
    </main>
  );
}

export default App;
