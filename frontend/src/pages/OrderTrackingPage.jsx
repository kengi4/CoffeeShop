import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

const TERMINAL_STATUSES = new Set(['Ready', 'Completed']);

const STATUS_META = {
  Pending: { label: 'Очікує підтвердження', className: 'status-badge status-pending' },
  Paid: { label: 'Оплачено', className: 'status-badge status-progress' },
  'In Progress': { label: 'Готується баристою', className: 'status-badge status-progress' },
  Ready: { label: 'Готово до видачі!', className: 'status-badge status-ready' },
  Completed: { label: 'Завершено', className: 'status-badge status-ready' },
};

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
        setError('Замовлення не знайдено або виникла помилка завантаження.');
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

  if (loading && !order) return <div className="loading">Завантаження статусу замовлення…</div>;
  if (error) {
    return (
      <div className="error" role="alert">
        <p>{error}</p>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/')}>
          Повернутися до меню
        </button>
      </div>
    );
  }
  if (!order) return null;

  const isTerminal = TERMINAL_STATUSES.has(order.status);
  const statusInfo = STATUS_META[order.status] || { label: order.status, className: 'status-badge status-pending' };

  return (
    <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
      <h2>Статус замовлення</h2>

      <div style={{
        margin: '1.5rem auto',
        padding: '1.75rem',
        borderRadius: '12px',
        background: '#F8FAFC',
        border: '1px solid #E2E8F0',
        maxWidth: '420px',
        width: '100%'
      }}>
        <h3>Замовлення #{String(order.id ?? '').substring(0, 8)}</h3>

        <div className={statusInfo.className}>
          {statusInfo.label}
        </div>

        <p style={{ color: 'var(--text-light)', fontSize: '0.95rem' }}>
          Сума до сплати: <strong>{Number(order.totalPrice).toFixed(2)} ₴</strong>
        </p>

        <div style={{ marginTop: '1.25rem', textAlign: 'left' }}>
          <h4>Позиції:</h4>
          <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
            {order.OrderItems?.map((item, index) => (
              <li key={item.id ?? `${item.productId}-${index}`} style={{ padding: '0.35rem 0', borderBottom: '1px solid #E2E8F0' }}>
                {item.Product?.name} × {item.quantity}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>
        {isTerminal ? 'Замовлення готове — автооновлення зупинено.' : 'Статус оновлюється автоматично кожні 5 секунд.'}
      </p>

      <button className="btn btn-primary" style={{ marginTop: '1.25rem' }} onClick={() => navigate('/')}>
        Повернутися до меню
      </button>
    </div>
  );
}

export default OrderTrackingPage;
