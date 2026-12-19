import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import AdminPage from './pages/AdminPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import LoginPage from './pages/LoginPage';
import { useAuth } from './useAuth';
import { ShoppingCart, LogOut, User as UserIcon, Coffee } from 'lucide-react';

const CART_STORAGE_KEY = 'coffee_shop_cart';

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
};

const ProtectedRoute = ({ children, requireAdmin, requireClient }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (requireAdmin && user.role !== 'Admin') return <Navigate to="/" />;
  if (requireClient && user.role !== 'Client') return <Navigate to="/admin" />;
  return children;
};

const NotFoundPage = () => (
  <div className="empty-state">
    <h2>404 — Сторінку не знайдено</h2>
    <p style={{ marginBottom: '1.25rem' }}>Запитаний маршрут не існує або був переміщений.</p>
    <Link to="/" className="btn btn-primary">Повернутися до меню</Link>
  </div>
);

function App() {
  const [cart, setCart] = useState(readStoredCart);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`«${product.name}» додано до кошика`);
  };

  const updateQuantity = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem(CART_STORAGE_KEY);
  };

  const handleLogout = () => {
    clearCart();
    logout();
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand">
          <Link to="/"><Coffee size={22} style={{ marginRight: '8px', flexShrink: 0 }} /> Coffee Shop</Link>
        </div>

        {user && (
          <div className="nav-links">
            <div className="user-info" title={`Профіль: ${user.name}`}>
              <UserIcon size={16} />
              <span className="user-name">{user.name}</span>
              {user.role === 'Client' && (
                <span className="loyalty-badge" title="Бонусні бали лояльності">★ {user.loyaltyPoints || 0}</span>
              )}
            </div>

            {user.role === 'Admin' && (
              <Link to="/admin" className="nav-text-link">Адмін-панель</Link>
            )}

            {user.role === 'Client' && (
              <Link to="/cart" className="cart-link" aria-label="Кошик" title="Кошик">
                <ShoppingCart size={20} />
                {cartItemsCount > 0 && <span className="cart-badge">{cartItemsCount}</span>}
              </Link>
            )}

            <button className="logout-btn" onClick={handleLogout} aria-label="Вийти" title="Вийти">
              <LogOut size={18} />
            </button>
          </div>
        )}
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <ProtectedRoute>
              <MenuPage cart={cart} addToCart={addToCart} />
            </ProtectedRoute>
          } />

          <Route path="/cart" element={
            <ProtectedRoute requireClient={true}>
              <CartPage
                cart={cart}
                updateQuantity={updateQuantity}
                removeFromCart={removeFromCart}
                clearCart={clearCart}
              />
            </ProtectedRoute>
          } />

          <Route path="/order/:id" element={
            <ProtectedRoute>
              <OrderTrackingPage />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute requireAdmin={true}>
              <AdminPage />
            </ProtectedRoute>
          } />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
