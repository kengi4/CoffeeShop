import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

function MenuPage({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
        setError('Failed to load menu items.');
        console.error(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadProducts]);

  const handleRetry = async () => {
    setLoading(true);
    try {
      const data = await loadProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError('Failed to load menu items.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading menu...</div>;
  if (error) {
    return (
      <div className="error">
        <p>{error}</p>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={handleRetry}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2>Our Menu</h2>
      <div className="products-grid" style={{ marginTop: '1rem' }}>
        {products.map(product => (
          <div key={product.id} className="product-card">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="product-image" loading="lazy" />
            ) : (
              <div className="product-image" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                No image
              </div>
            )}
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-price">${Number(product.price).toFixed(2)}</p>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => addToCart(product)}>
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
