import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const ORDER_STATUS_META = {
  Pending: { label: 'Очікує підтвердження', className: 'status-badge status-badge-sm status-pending', next: 'Paid', nextLabel: 'Підтвердити' },
  Paid: { label: 'Підтверджено', className: 'status-badge status-badge-sm status-progress', next: 'In Progress', nextLabel: 'У роботу' },
  'In Progress': { label: 'Готується', className: 'status-badge status-badge-sm status-progress', next: 'Ready', nextLabel: 'Готово' },
  Ready: { label: 'Готово до видачі', className: 'status-badge status-badge-sm status-ready', next: 'Completed', nextLabel: 'Видано' },
  Completed: { label: 'Завершено', className: 'status-badge status-badge-sm status-ready', next: null, nextLabel: null },
};

function AdminPage() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formProduct, setFormProduct] = useState({ name: '', price: '', imageUrl: '', isAvailable: true });

  const loadData = useCallback(async () => {
    const [productsRes, ordersRes] = await Promise.all([
      api.getProducts(),
      api.getOrders(),
    ]);
    return {
      products: productsRes.data,
      orders: ordersRes.data,
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadData()
      .then((data) => {
        if (!active) return;
        setProducts(data.products);
        setOrders(data.orders);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError('Не вдалося завантажити дані панелі адміністратора.');
        console.error(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadData]);

  const refreshAll = async () => {
    try {
      const data = await loadData();
      setProducts(data.products);
      setOrders(data.orders);
      setError(null);
    } catch (err) {
      setError('Не вдалося оновити дані.');
      console.error(err);
    }
  };

  const handleAdvanceOrderStatus = async (order, nextStatus) => {
    setUpdatingOrderId(order.id);
    setError(null);
    setSuccess(null);
    try {
      await api.updateOrderStatus(order.id, nextStatus);
      await refreshAll();
      const nextMeta = ORDER_STATUS_META[nextStatus];
      setSuccess(`Замовлення #${String(order.id).substring(0, 8)} переведено у статус «${nextMeta?.label || nextStatus}».`);
    } catch (err) {
      setError('Не вдалося оновити статус замовлення.');
      console.error('Failed to update order status', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const parsedPrice = parseFloat(formProduct.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Ціна має бути більшою за 0 ₴.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await api.createProduct({
        ...formProduct,
        price: parsedPrice
      });
      const addedName = formProduct.name;
      setFormProduct({ name: '', price: '', imageUrl: '', isAvailable: true });
      await refreshAll();
      setSuccess(`Позицію «${addedName}» успішно додано до меню.`);
    } catch (err) {
      setError('Не вдалося додати товар. Перевірте введені дані.');
      console.error('Failed to add product', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Видалити позицію «${product.name}» з меню?`)) return;
    setError(null);
    setSuccess(null);
    try {
      await api.deleteProduct(product.id);
      await refreshAll();
      setSuccess(`Позицію «${product.name}» видалено.`);
    } catch (err) {
      setError('Не вдалося видалити товар.');
      console.error('Failed to delete', err);
    }
  };

  return (
    <div>
      <h2>Панель адміністратора</h2>
      {error && <div className="error" role="alert">{error}</div>}
      {success && <div className="success-banner" role="status">{success}</div>}

      <div className="admin-section-header">
        <h3>Замовлення клієнтів</h3>
        <button type="button" className="btn btn-secondary btn-sm" onClick={refreshAll}>
          Оновити список
        </button>
      </div>

      {loading ? <div className="loading">Завантаження…</div> : orders.length === 0 ? (
        <div className="empty-state" style={{ padding: '1.5rem' }}>
          Поки що немає жодного замовлення.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Замовлення</th>
                <th>Клієнт</th>
                <th>Позиції</th>
                <th>Сума</th>
                <th>Статус</th>
                <th>Дія</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const statusInfo = ORDER_STATUS_META[order.status] || {
                  label: order.status,
                  className: 'status-badge status-badge-sm status-pending',
                  next: null,
                  nextLabel: null,
                };
                const itemsText = order.OrderItems?.length
                  ? order.OrderItems.map((it) => `${it.Product?.name || 'Товар'} × ${it.quantity}`).join(', ')
                  : '—';
                const isBusy = updatingOrderId === order.id;

                return (
                  <tr key={order.id}>
                    <td>#{String(order.id).substring(0, 8)}</td>
                    <td>{order.User?.name || 'Гість'}</td>
                    <td className="order-items-cell">{itemsText}</td>
                    <td>{Number(order.totalPrice).toFixed(2)} ₴</td>
                    <td>
                      <span className={statusInfo.className}>{statusInfo.label}</span>
                    </td>
                    <td>
                      {statusInfo.next ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={isBusy}
                          onClick={() => handleAdvanceOrderStatus(order, statusInfo.next)}
                        >
                          {isBusy ? 'Оновлення…' : statusInfo.nextLabel}
                        </button>
                      ) : (
                        <span style={{ color: 'var(--success)', fontWeight: 600 }}>Виконано ✓</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-form-card">
        <h3>Додати новий товар</h3>
        <form onSubmit={handleAddProduct} className="admin-form">
          <input
            type="text"
            className="form-input"
            placeholder="Назва позиції"
            minLength={2}
            maxLength={100}
            value={formProduct.name}
            onChange={e => setFormProduct({ ...formProduct, name: e.target.value })}
            required
          />
          <input
            type="number"
            className="form-input"
            placeholder="Ціна (₴)"
            min="0.01"
            step="0.01"
            value={formProduct.price}
            onChange={e => setFormProduct({ ...formProduct, price: e.target.value })}
            required
          />
          <input
            type="url"
            className="form-input"
            placeholder="Посилання на фото (необов’язково)"
            value={formProduct.imageUrl}
            onChange={e => setFormProduct({ ...formProduct, imageUrl: e.target.value })}
          />
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Додавання…' : 'Додати товар'}
          </button>
        </form>
      </div>

      <h3 style={{ marginTop: '2rem' }}>Керування меню</h3>
      {loading ? <div className="loading">Завантаження…</div> : products.length === 0 ? (
        <div className="empty-state">У меню ще немає жодного товару.</div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Назва</th>
                <th>Ціна</th>
                <th>У наявності</th>
                <th>Дії</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{Number(p.price).toFixed(2)} ₴</td>
                  <td>{p.isAvailable ? 'Так' : 'Ні'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-danger-outline"
                      onClick={() => handleDelete(p)}
                    >
                      Видалити
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
