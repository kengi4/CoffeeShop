import { useState, useEffect } from 'react';
import { api } from '../api';

function MenuPage({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.getProducts();
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load menu items.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading menu...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <h2>Our Menu</h2>
      <div className="products-grid" style={{ marginTop: '1rem' }}>
        {products.map(product => (
          <div key={product.id} className="product-card">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="product-image" />
            ) : (
              <div className="product-image" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                No image
              </div>
            )}
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-price">${Number(product.price).toFixed(2)}</p>
              <button className="btn" style={{ width: '100%' }} onClick={() => addToCart(product)}>
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MenuPage;
