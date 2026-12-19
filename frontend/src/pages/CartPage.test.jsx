import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CartPage from './CartPage';
import { AuthContext } from '../useAuth';
import { api } from '../api';

vi.mock('../api', () => ({
  api: {
    createOrder: vi.fn(),
  },
}));

describe('CartPage (AAA Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders empty cart state when cart has no items', () => {
    // Arrange & Act
    render(
      <AuthContext.Provider value={{ user: { id: 'u-1', name: 'Петро', role: 'Client' } }}>
        <MemoryRouter>
          <CartPage cart={[]} updateQuantity={vi.fn()} removeFromCart={vi.fn()} clearCart={vi.fn()} />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    // Assert
    expect(screen.getByText('Ваш кошик порожній')).toBeInTheDocument();
  });

  test('calculates total in UAH and submits order successfully', async () => {
    // Arrange
    const clearCart = vi.fn();
    api.createOrder.mockResolvedValueOnce({ data: { id: 'order-123' } });
    const cart = [
      { product: { id: 'p-1', name: 'Капучино', price: '65.00' }, quantity: 2 },
      { product: { id: 'p-2', name: 'Круасан', price: '85.00' }, quantity: 1 },
    ];

    render(
      <AuthContext.Provider value={{ user: { id: 'u-1', name: 'Петро', role: 'Client' } }}>
        <MemoryRouter>
          <CartPage cart={cart} updateQuantity={vi.fn()} removeFromCart={vi.fn()} clearCart={clearCart} />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    // Assert total
    expect(screen.getByText('215.00 ₴')).toBeInTheDocument();

    // Act
    fireEvent.click(screen.getByText('Оплатити та замовити'));

    // Assert API call & clearCart
    await waitFor(() => {
      expect(api.createOrder).toHaveBeenCalledWith({
        userId: 'u-1',
        items: [
          { productId: 'p-1', quantity: 2 },
          { productId: 'p-2', quantity: 1 },
        ],
      });
      expect(clearCart).toHaveBeenCalledTimes(1);
    });
  });
});
