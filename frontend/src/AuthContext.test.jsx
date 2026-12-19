import { describe, test, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthProvider } from './AuthContext';
import { useAuth } from './useAuth';

function AuthConsumer() {
  const { user, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="user-name">{user ? user.name : 'anonymous'}</span>
      <button onClick={() => login({ id: 'u-1', name: 'Петро', role: 'Client' })}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('AuthContext (AAA Unit Tests)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('synchronously restores saved user from localStorage on initial render', () => {
    // Arrange
    localStorage.setItem('user', JSON.stringify({ id: 'u-42', name: 'Олексій', role: 'Client' }));

    // Act
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    // Assert
    expect(screen.getByTestId('user-name')).toHaveTextContent('Олексій');
  });

  test('recovers safely and clears corrupt JSON from localStorage', () => {
    // Arrange
    localStorage.setItem('user', '{broken_json');

    // Act
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    // Assert
    expect(screen.getByTestId('user-name')).toHaveTextContent('anonymous');
    expect(localStorage.getItem('user')).toBeNull();
  });

  test('updates state and localStorage on login and logout', () => {
    // Arrange
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    // Act
    fireEvent.click(screen.getByText('Login'));
    expect(screen.getByTestId('user-name')).toHaveTextContent('Петро');
    expect(JSON.parse(localStorage.getItem('user')).name).toBe('Петро');

    fireEvent.click(screen.getByText('Logout'));

    // Assert
    expect(screen.getByTestId('user-name')).toHaveTextContent('anonymous');
    expect(localStorage.getItem('user')).toBeNull();
  });
});
