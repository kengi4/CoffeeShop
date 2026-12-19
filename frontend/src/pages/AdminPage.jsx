import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

function AdminPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formProduct, setFormProduct] = useState({ name: '', price: '', imageUrl: '', isAvailable: true });

  const loadProducts = useCallback(async () => {
    const response = await api.getProducts();
    return response.data;
  }, []);

  useEffect(() => {
    let active = true;
    loadProducts()
      .then((data) => {
        if (!active) return;
        setProducts(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError('Не вдалося завантажити список позицій меню.');
        console.error(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadProducts]);

  const refreshProducts = async () => {
    const data = await loadProducts();
    setProducts(data);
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
      await refreshProducts();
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
      await refreshProducts();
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

      <div className="admin-form-card">
        <h3>Додати новий товар</h3>
        <form onSubmit={handleAddProduct} className="admin-form">
          <input
            type="text"
            className="form-input"
            placeholder="Назва позиції"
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
