import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

function AdminPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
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
        setError('Failed to load products.');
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
      setError('Price must be greater than 0.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await api.createProduct({
        ...formProduct,
        price: parsedPrice
      });
      setFormProduct({ name: '', price: '', imageUrl: '', isAvailable: true });
      await refreshProducts();
    } catch (err) {
      setError('Failed to add product.');
      console.error('Failed to add product', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setError(null);
    try {
      await api.deleteProduct(product.id);
      await refreshProducts();
    } catch (err) {
      setError('Failed to delete product.');
      console.error('Failed to delete', err);
    }
  };

  return (
    <div>
      <h2>Admin Panel</h2>
      {error && <div className="error">{error}</div>}

      <div style={{ marginTop: '2rem', background: '#f9f9f9', padding: '1rem', borderRadius: '8px' }}>
        <h3>Add New Product</h3>
        <form onSubmit={handleAddProduct} style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Name"
            value={formProduct.name}
            onChange={e => setFormProduct({ ...formProduct, name: e.target.value })}
            required
            style={{ padding: '0.5rem' }}
          />
          <input
            type="number"
            placeholder="Price"
            min="0.01"
            step="0.01"
            value={formProduct.price}
            onChange={e => setFormProduct({ ...formProduct, price: e.target.value })}
            required
            style={{ padding: '0.5rem' }}
          />
          <input
            type="url"
            placeholder="Image URL (optional)"
            value={formProduct.imageUrl}
            onChange={e => setFormProduct({ ...formProduct, imageUrl: e.target.value })}
            style={{ padding: '0.5rem' }}
          />
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Product'}
          </button>
        </form>
      </div>

      <h3 style={{ marginTop: '2rem' }}>Manage Menu</h3>
      {loading ? <p>Loading...</p> : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>${Number(p.price).toFixed(2)}</td>
                <td>{p.isAvailable ? 'Yes' : 'No'}</td>
                <td>
                  <button
                    onClick={() => handleDelete(p)}
                    style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminPage;
