const { Order, OrderItem, Product } = require('../models');

const createOrder = async (req, res) => {
    try {
        const { userId, items } = req.body;
        
        let totalPrice = 0;
        const orderItemsData = [];
        
        for (const item of items) {
            const product = await Product.findByPk(item.productId);
            if (!product) {
                return res.status(404).json({ error: `Product with ID ${item.productId} not found` });
            }
            if (!product.isAvailable) {
                return res.status(400).json({ error: `Product ${product.name} is not available` });
            }
            
            const price = product.price;
            totalPrice += price * item.quantity;
            
            orderItemsData.push({
                productId: product.id,
                quantity: item.quantity,
                priceAtPurchase: price
            });
        }
        
        const order = await Order.create({
            userId,
            totalPrice
        });
        
        for (const oi of orderItemsData) {
            await OrderItem.create({
                ...oi,
                orderId: order.id
            });
        }
        
        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [{ model: OrderItem, include: [Product] }]
        });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) return res.status(404).json({ error: 'Order not found' });
        
        await order.update({ status });
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { createOrder, getOrderById, updateOrderStatus };
