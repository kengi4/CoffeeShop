import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../useAuth';

function CartPage({ cart, updateQuantity, removeFromCart, clearCart }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const total = cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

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
      setError('Не вдалося оформити замовлення. Перевірте наявність позицій і спробуйте ще раз.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <h2 style={{ color: 'var(--text-light)' }}>Ваш кошик порожній</h2>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/')}>
          Перейти до меню
        </button>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h2>Ваш кошик</h2>
      {error && <div className="error" role="alert">{error}</div>}

      <div className="cart-items">
        {cart.map(item => (
          <div key={item.product.id} className="cart-item">
            <div className="cart-item-info">
              <h3>{item.product.name}</h3>
              <p style={{ color: 'var(--text-light)' }}>{Number(item.product.price).toFixed(2)} ₴ / шт.</p>
            </div>
            <div className="cart-actions">
              <div className="cart-controls">
                <button
                  type="button"
                  aria-label={`Зменшити кількість ${item.product.name}`}
                  disabled={isSubmitting || item.quantity <= 1}
                  onClick={() => updateQuantity(item.product.id, -1)}
                >
                  -
                </button>
                <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`Збільшити кількість ${item.product.name}`}
                  disabled={isSubmitting}
                  onClick={() => updateQuantity(item.product.id, 1)}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="btn-danger-outline"
                aria-label={`Видалити ${item.product.name} з кошика`}
                disabled={isSubmitting}
                onClick={() => removeFromCart(item.product.id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-total">
        <span>Разом:</span>
        <span style={{ color: 'var(--primary)' }}>{total.toFixed(2)} ₴</span>
      </div>

      <button
        className="btn btn-primary checkout-btn"
        onClick={handleCheckout}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Оформлення…' : 'Оплатити та замовити'}
      </button>
    </div>
  );
}

export default CartPage;
