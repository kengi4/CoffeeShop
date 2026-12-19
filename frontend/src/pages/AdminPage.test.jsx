import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminPage from './AdminPage';
import { api } from '../api';

vi.mock('../api', () => ({
  api: {
    getProducts: vi.fn(),
    getOrders: vi.fn(),
    updateOrderStatus: vi.fn(),
    createProduct: vi.fn(),
    deleteProduct: vi.fn(),
  },
}));

describe('AdminPage orders confirmation (AAA Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('displays incoming orders and confirms a pending order on click', async () => {
    // Arrange
    const pendingOrder = {
      id: 'ord-11112222',
      totalPrice: '130.00',
      status: 'Pending',
      User: { name: 'Гість кав’ярні' },
      OrderItems: [{ id: 'oi-1', quantity: 2, Product: { name: 'Капучино' } }],
    };
    const paidOrder = { ...pendingOrder, status: 'Paid' };

    api.getProducts.mockResolvedValue({ data: [] });
    api.getOrders
      .mockResolvedValueOnce({ data: [pendingOrder] })
      .mockResolvedValueOnce({ data: [paidOrder] });
    api.updateOrderStatus.mockResolvedValueOnce({ data: paidOrder });

    render(<AdminPage />);

    // Wait for order to render
    await waitFor(() => {
      expect(screen.getByText('#ord-1111')).toBeInTheDocument();
      expect(screen.getByText('Капучино × 2')).toBeInTheDocument();
    });

    // Act
    fireEvent.click(screen.getByRole('button', { name: 'Підтвердити' }));

    // Assert
    await waitFor(() => {
      expect(api.updateOrderStatus).toHaveBeenCalledWith('ord-11112222', 'Paid');
      expect(screen.getByText('Підтверджено')).toBeInTheDocument();
    });
  });
});
