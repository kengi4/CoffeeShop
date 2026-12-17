import { useState, useEffect } from 'react';
import { api } from '../api';

function AdminPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formProduct, setFormProduct] = useState({ name: '', price: '', imageUrl: '', isAvailable: true });
  
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      // In a real app we'd fetch all products, including unavailable ones for admin.
      // Assuming GET /api/products returns what we need.
      const response = await api.getProducts();
      setProducts(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.createProduct({
        ...formProduct,
        price: parseFloat(formProduct.price)
      });
      setFormProduct({ name: '', price: '', imageUrl: '', isAvailable: true });
      fetchProducts();
    } catch (err) {
      console.error('Failed to add product', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteProduct(id);
      fetchProducts();
    } catch (err) {
      console.error('Failed to delete', err);
    }
  };

  return (
    <div>
      <h2>Admin Panel</h2>
      
      <div style={{ marginTop: '2rem', background: '#f9f9f9', padding: '1rem', borderRadius: '8px' }}>
        <h3>Add New Product</h3>
        <form onSubmit={handleAddProduct} style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            placeholder="Name" 
            value={formProduct.name} 
            onChange={e => setFormProduct({...formProduct, name: e.target.value})}
            required
            style={{ padding: '0.5rem' }}
          />
          <input 
            type="number" 
            placeholder="Price" 
            step="0.01"
            value={formProduct.price} 
            onChange={e => setFormProduct({...formProduct, price: e.target.value})}
            required
            style={{ padding: '0.5rem' }}
          />
          <input 
            type="url" 
            placeholder="Image URL (optional)" 
            value={formProduct.imageUrl} 
            onChange={e => setFormProduct({...formProduct, imageUrl: e.target.value})}
            style={{ padding: '0.5rem' }}
          />
          <button type="submit" className="btn">Add Product</button>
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
                  <button onClick={() => handleDelete(p.id)} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>Delete</button>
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
