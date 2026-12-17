import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';

function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrder();
    // Poll for status updates
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await api.getOrder(id);
      setOrder(response.data);
      setError(null);
    } catch (err) {
      if (!order) {
        setError('Order not found or loading failed.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !order) return <div className="loading">Loading order status...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!order) return null;

  return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h2>Order Status</h2>
      
      <div style={{ 
        margin: '2rem auto', 
        padding: '2rem', 
        borderRadius: '8px',
        background: '#f9f9f9',
        display: 'inline-block',
        minWidth: '300px'
      }}>
        <h3>Order #{order.id.substring(0, 8)}...</h3>
        
        <div style={{ 
          fontSize: '1.5rem', 
          fontWeight: 'bold', 
          color: '#27ae60',
          margin: '1rem 0'
        }}>
          {order.status}
        </div>
        
        <p style={{ color: '#666', fontSize: '0.9rem' }}>
          Total: ${Number(order.totalPrice).toFixed(2)}
        </p>

        <div style={{ marginTop: '1.5rem', textAlign: 'left' }}>
          <h4>Items:</h4>
          <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
            {order.OrderItems?.map(item => (
              <li key={item.id} style={{ padding: '0.25rem 0', borderBottom: '1px solid #eee' }}>
                {item.Product?.name} x{item.quantity}
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      <p style={{ color: '#888', fontSize: '0.8rem' }}>
        (Status auto-updates every 5 seconds)
      </p>
    </div>
  );
}

export default OrderTrackingPage;
