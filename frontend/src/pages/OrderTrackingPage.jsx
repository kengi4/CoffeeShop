import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

const TERMINAL_STATUSES = new Set(['Ready', 'Completed']);

function OrderTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasLoadedRef = useRef(false);

  const fetchOrder = useCallback(async (signal) => {
    try {
      const response = await api.getOrder(id, { signal });
      hasLoadedRef.current = true;
      setOrder(response.data);
      setError(null);
      return response.data;
    } catch (err) {
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
        return null;
      }
      if (!hasLoadedRef.current) {
        setError('Order not found or loading failed.');
      }
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    hasLoadedRef.current = false;
    const controller = new AbortController();
    let intervalId = null;

    const poll = async () => {
      const data = await fetchOrder(controller.signal);
      if (data && TERMINAL_STATUSES.has(data.status) && intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    poll();
    intervalId = setInterval(poll, 5000);

    return () => {
      controller.abort();
      if (intervalId) clearInterval(intervalId);
    };
  }, [fetchOrder]);

  if (loading && !order) return <div className="loading">Loading order status...</div>;
  if (error) {
    return (
      <div className="error">
        <p>{error}</p>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/')}>
          Back to Menu
        </button>
      </div>
    );
  }
  if (!order) return null;

  const isTerminal = TERMINAL_STATUSES.has(order.status);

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
        <h3>Order #{String(order.id ?? '').substring(0, 8)}...</h3>

        <div style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: isTerminal ? '#27ae60' : '#d97706',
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
            {order.OrderItems?.map((item, index) => (
              <li key={item.id ?? `${item.productId}-${index}`} style={{ padding: '0.25rem 0', borderBottom: '1px solid #eee' }}>
                {item.Product?.name} x{item.quantity}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p style={{ color: '#888', fontSize: '0.8rem' }}>
        {isTerminal ? '(Order is ready — auto-updates stopped)' : '(Status auto-updates every 5 seconds)'}
      </p>

      <button className="btn btn-primary" style={{ marginTop: '1.25rem' }} onClick={() => navigate('/')}>
        Back to Menu
      </button>
    </div>
  );
}

export default OrderTrackingPage;
