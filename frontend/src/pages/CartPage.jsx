import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

function CartPage({ cart, updateQuantity, clearCart }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      const orderData = {
        userId: user.id,
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      };
      
      const response = await api.createOrder(orderData);
      clearCart();
      navigate(`/order/${response.data.id}`);
    } catch (err) {
      setError('Failed to place order. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2 style={{ color: '#888' }}>Your cart is empty</h2>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/')}>
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h2>Your Cart</h2>
      {error && <div className="error">{error}</div>}
      
      <div className="cart-items" style={{ marginTop: '1rem' }}>
        {cart.map(item => (
          <div key={item.product.id} className="cart-item">
            <div className="cart-item-info">
              <h3>{item.product.name}</h3>
              <p>${Number(item.product.price).toFixed(2)} each</p>
            </div>
            <div className="cart-controls">
              <button onClick={() => updateQuantity(item.product.id, -1)}>-</button>
              <span style={{ minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
              <button onClick={() => updateQuantity(item.product.id, 1)}>+</button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="cart-total">
        <span>Total:</span>
        <span style={{ color: '#6f4e37' }}>${total.toFixed(2)}</span>
      </div>
      
      <button 
        className="btn btn-primary checkout-btn" 
        onClick={handleCheckout} 
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Processing...' : 'Pay & Order'}
      </button>
    </div>
  );
}

export default CartPage;
