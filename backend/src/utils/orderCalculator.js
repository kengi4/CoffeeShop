class OrderCalculationError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.name = 'OrderCalculationError';
        this.statusCode = statusCode;
    }
}

/**
 * Pure function that validates cart items against a map of available products
 * and calculates exact order items and rounded totalPrice without touching DB.
 *
 * @param {Array<{ productId: string, quantity: number }>} items
 * @param {Map<string, { id: string, name: string, price: string | number, isAvailable: boolean }>} productMap
 * @returns {{ totalPrice: number, orderItemsData: Array<{ productId: string, quantity: number, priceAtPurchase: number }> }}
 */
const calculateOrderTotals = (items, productMap) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new OrderCalculationError('Order must contain at least one item', 400);
    }

    let totalPrice = 0;
    const orderItemsData = [];

    for (const item of items) {
        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new OrderCalculationError(`Invalid quantity for product ${item.productId}`, 400);
        }

        const product = productMap.get(item.productId);
        if (!product) {
            throw new OrderCalculationError(`Product with ID ${item.productId} not found`, 404);
        }
        if (!product.isAvailable) {
            throw new OrderCalculationError(`Product ${product.name} is not available`, 400);
        }

        const price = Number(product.price);
        if (!Number.isFinite(price) || price <= 0) {
            throw new OrderCalculationError(`Invalid price for product ${product.name}`, 400);
        }

        totalPrice += price * item.quantity;
        orderItemsData.push({
            productId: product.id,
            quantity: item.quantity,
            priceAtPurchase: price,
        });
    }

    return {
        totalPrice: Math.round(totalPrice * 100) / 100,
        orderItemsData,
    };
};

module.exports = { calculateOrderTotals, OrderCalculationError };
