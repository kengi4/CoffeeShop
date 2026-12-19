import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../useAuth';
import { Coffee, LogIn, ShieldAlert } from 'lucide-react';

function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (role) => {
    setIsLoading(true);
    setError(null);
    try {
      const telegramId = role === 'Admin' ? 'admin_tg_123' : 'client_tg_' + Math.floor(Math.random() * 1000);
      const name = role === 'Admin' ? 'Адміністратор' : 'Гість кав’ярні';

      const response = await api.loginUser({ telegramId, name, role });
      login(response.data);

      if (role === 'Admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      console.error('Login failed', err);
      setError('Не вдалося виконати вхід. Перевірте підключення до сервера та спробуйте ще раз.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <Coffee size={48} color="#6f4e37" />
          <h2>Вітаємо у Coffee Shop</h2>
          <p style={{ color: 'var(--text-light)' }}>Увійдіть, щоб зробити замовлення без черги</p>
        </div>

        {error && <div className="error" role="alert">{error}</div>}

        <div className="login-actions">
          <button
            className="btn btn-primary"
            onClick={() => handleLogin('Client')}
            disabled={isLoading}
          >
            <LogIn size={20} />
            {isLoading ? 'Вхід…' : 'Увійти через Telegram (Демо)'}
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => handleLogin('Admin')}
            disabled={isLoading}
          >
            <ShieldAlert size={20} />
            {isLoading ? 'Вхід…' : 'Вхід для адміністратора (Демо)'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
