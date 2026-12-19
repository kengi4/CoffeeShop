const { calculateOrderTotals, OrderCalculationError } = require('../src/utils/orderCalculator');

describe('calculateOrderTotals (Pure Unit Tests - AAA)', () => {
    test('calculates rounded totalPrice and orderItemsData for valid available items', () => {
        // Arrange
        const productMap = new Map([
            ['p-1', { id: 'p-1', name: 'Капучино', price: '65.50', isAvailable: true }],
            ['p-2', { id: 'p-2', name: 'Круасан', price: '84.99', isAvailable: true }],
        ]);
        const items = [
            { productId: 'p-1', quantity: 2 },
            { productId: 'p-2', quantity: 1 },
        ];

        // Act
        const result = calculateOrderTotals(items, productMap);

        // Assert
        expect(result.totalPrice).toBe(215.99);
        expect(result.orderItemsData).toEqual([
            { productId: 'p-1', quantity: 2, priceAtPurchase: 65.5 },
            { productId: 'p-2', quantity: 1, priceAtPurchase: 84.99 },
        ]);
    });

    test('throws 404 OrderCalculationError when product does not exist', () => {
        // Arrange
        const productMap = new Map();
        const items = [{ productId: 'missing-id', quantity: 1 }];

        // Act & Assert
        expect(() => calculateOrderTotals(items, productMap)).toThrow(OrderCalculationError);
        try {
            calculateOrderTotals(items, productMap);
        } catch (err) {
            expect(err.statusCode).toBe(404);
            expect(err.message).toContain('missing-id');
        }
    });

    test('throws 400 OrderCalculationError when product is not available', () => {
        // Arrange
        const productMap = new Map([
            ['p-1', { id: 'p-1', name: 'Матча-лате', price: '90.00', isAvailable: false }],
        ]);
        const items = [{ productId: 'p-1', quantity: 1 }];

        // Act & Assert
        expect(() => calculateOrderTotals(items, productMap)).toThrow(
            'Product Матча-лате is not available'
        );
    });

    test('throws 400 OrderCalculationError when items array is empty', () => {
        // Arrange
        const productMap = new Map();

        // Act & Assert
        expect(() => calculateOrderTotals([], productMap)).toThrow(
            'Order must contain at least one item'
        );
    });

    test('throws 400 OrderCalculationError when quantity is less than 1', () => {
        // Arrange
        const productMap = new Map([
            ['p-1', { id: 'p-1', name: 'Еспресо', price: '45.00', isAvailable: true }],
        ]);
        const items = [{ productId: 'p-1', quantity: 0 }];

        // Act & Assert
        expect(() => calculateOrderTotals(items, productMap)).toThrow(
            'Invalid quantity for product p-1'
        );
    });

    test('throws 400 OrderCalculationError when product price is non-positive', () => {
        // Arrange
        const productMap = new Map([
            ['p-1', { id: 'p-1', name: 'Еспресо', price: '0.00', isAvailable: true }],
        ]);
        const items = [{ productId: 'p-1', quantity: 1 }];

        // Act & Assert
        expect(() => calculateOrderTotals(items, productMap)).toThrow(
            'Invalid price for product Еспресо'
        );
    });
});
