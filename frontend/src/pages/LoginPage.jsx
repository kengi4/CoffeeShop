import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Coffee, LogIn, ShieldAlert } from 'lucide-react';

function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (role) => {
    setIsLoading(true);
    try {
      const telegramId = role === 'Admin' ? 'admin_tg_123' : 'client_tg_' + Math.floor(Math.random() * 1000);
      const name = role === 'Admin' ? 'Admin User' : 'Guest Client';
      
      const response = await api.loginUser({ telegramId, name, role });
      login(response.data);
      
      if (role === 'Admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      console.error('Login failed', err);
      alert('Login failed. Ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <Coffee size={48} color="#6f4e37" />
          <h2>Welcome to Coffee Shop</h2>
          <p>Please log in to continue</p>
        </div>
        
        <div className="login-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => handleLogin('Client')}
            disabled={isLoading}
          >
            <LogIn size={20} />
            Login via Telegram
          </button>
          
          <button 
            className="btn btn-secondary" 
            onClick={() => handleLogin('Admin')}
            disabled={isLoading}
          >
            <ShieldAlert size={20} />
            Login as Admin (Test)
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
