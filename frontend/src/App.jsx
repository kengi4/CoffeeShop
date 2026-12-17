import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useState } from 'react';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import AdminPage from './pages/AdminPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import LoginPage from './pages/LoginPage';
import { useAuth } from './useAuth';
import { ShoppingCart, LogOut, User as UserIcon, Coffee } from 'lucide-react';

const ProtectedRoute = ({ children, requireAdmin }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (requireAdmin && user.role !== 'Admin') return <Navigate to="/" />;
  return children;
};

function App() {
  const [cart, setCart] = useState([]);
  const { user, logout } = useAuth();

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
  };

  const updateQuantity = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const clearCart = () => setCart([]);

  const handleLogout = () => {
    clearCart();
    logout();
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand">
          <Link to="/"><Coffee size={24} style={{ marginRight: '8px' }}/> Coffee Shop</Link>
        </div>
        
        {user && (
          <div className="nav-links">
            <div className="user-info">
              <UserIcon size={18} />
              <span>{user.name}</span>
              {user.role === 'Client' && (
                <span className="loyalty-badge">★ {user.loyaltyPoints || 0}</span>
              )}
            </div>
            
            {user.role === 'Admin' && <Link to="/admin">Admin Panel</Link>}
            
            {user.role === 'Client' && (
              <Link to="/cart" className="cart-link">
                <ShoppingCart size={22} />
                {cartItemsCount > 0 && <span className="cart-badge">{cartItemsCount}</span>}
              </Link>
            )}
            
            <button className="logout-btn" onClick={handleLogout} aria-label="Logout" title="Logout">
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
              <MenuPage addToCart={addToCart} />
            </ProtectedRoute>
          } />
          
          <Route path="/cart" element={
            <ProtectedRoute>
              <CartPage cart={cart} updateQuantity={updateQuantity} clearCart={clearCart} />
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
        </Routes>
      </main>
    </div>
  );
}

export default App;
