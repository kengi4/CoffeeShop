import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../useAuth';

function MenuPage({ cart = [], addToCart }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState({});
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
        setError('Не вдалося завантажити меню. Перевірте з’єднання та повторіть спробу.');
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
      setError('Не вдалося завантажити меню. Перевірте з’єднання та повторіть спробу.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCartQty = (productId) => {
    const found = cart.find(item => item.product.id === productId);
    return found ? found.quantity : 0;
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  if (loading) return <div className="loading">Завантаження меню…</div>;
  if (error) {
    return (
      <div className="error" role="alert">
        <p>{error}</p>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={handleRetry}>
          Спробувати ще раз
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="menu-header">
        <h2>Наше меню</h2>
        <input
          type="search"
          className="form-input search-input"
          placeholder="Пошук напоїв та десертів…"
          aria-label="Пошук по меню"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredProducts.length === 0 ? (
        <div className="empty-state">
          {products.length === 0 ? 'Меню тимчасово порожнє. Зазирніть пізніше!' : 'За вашим запитом нічого не знайдено.'}
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map(product => {
            const qty = getCartQty(product.id);
            const hasImage = Boolean(product.imageUrl) && !failedImages[product.id];
            return (
              <div key={product.id} className="product-card">
                {hasImage ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="product-image"
                    loading="lazy"
                    onError={() => setFailedImages(prev => ({ ...prev, [product.id]: true }))}
                  />
                ) : (
                  <div className="product-image">
                    <Coffee size={40} />
                    <span>Без фото</span>
                  </div>
                )}
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-price">{Number(product.price).toFixed(2)} ₴</p>
                  {isAdmin ? (
                    <Link to="/admin" className="btn btn-secondary">
                      Керувати в адмін-панелі
                    </Link>
                  ) : (
                    <button className="btn btn-primary" onClick={() => addToCart(product)}>
                      {qty > 0 ? `Додати ще (у кошику: ${qty})` : 'Додати в кошик'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MenuPage;
