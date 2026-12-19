const { sequelize } = require('../config/db');
const { Order, OrderItem, Product, User } = require('../models');
const { calculateOrderTotals, OrderCalculationError } = require('../utils/orderCalculator');

const createOrder = async (req, res) => {
    try {
        const { userId, items } = req.body;

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: `User with ID ${userId} not found` });
        }

        const uniqueIds = [...new Set(items.map((item) => item.productId))];
        const products = await Product.findAll({ where: { id: uniqueIds } });
        const productMap = new Map(products.map((p) => [p.id, p]));

        const { totalPrice, orderItemsData } = calculateOrderTotals(items, productMap);

        const order = await sequelize.transaction(async (transaction) => {
            const createdOrder = await Order.create(
                { userId, totalPrice },
                { transaction }
            );

            await OrderItem.bulkCreate(
                orderItemsData.map((oi) => ({ ...oi, orderId: createdOrder.id })),
                { transaction }
            );

            return createdOrder;
        });

        return res.status(201).json(order);
    } catch (error) {
        if (error instanceof OrderCalculationError) {
            return res.status(error.statusCode).json({ error: error.message });
        }
        return res.status(500).json({ error: error.message });
    }
};

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            include: [
                { model: OrderItem, include: [Product] },
                { model: User, attributes: ['id', 'name', 'telegramId'] },
            ],
            order: [['createdAt', 'DESC']],
        });
        return res.json(orders);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [{ model: OrderItem, include: [Product] }],
        });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        return res.json(order);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) return res.status(404).json({ error: 'Order not found' });

        await order.update({ status });
        return res.json(order);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports = { createOrder, getAllOrders, getOrderById, updateOrderStatus };
