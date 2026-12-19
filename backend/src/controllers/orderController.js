const { sequelize } = require('../config/db');
const logger = require('../config/logger');
const { Order, OrderItem, Product, User } = require('../models');
const { calculateOrderTotals, OrderCalculationError } = require('../utils/orderCalculator');

const createOrder = async (req, res) => {
    try {
        const { userId, items } = req.body;

        const user = await User.findByPk(userId);
        if (!user) {
            logger.warn('Order creation rejected: user not found', { userId });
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

        logger.info('Order created', { orderId: order.id, userId, totalPrice });
        return res.status(201).json(order);
    } catch (error) {
        if (error instanceof OrderCalculationError) {
            logger.warn('Order calculation validation failed', {
                error: error.message,
                statusCode: error.statusCode,
                method: req.method,
                url: req.originalUrl,
                ip: req.ip,
            });
            return res.status(error.statusCode).json({ error: error.message });
        }
        logger.error('Failed to create order', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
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
        logger.error('Failed to fetch orders', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [{ model: OrderItem, include: [Product] }],
        });
        if (!order) {
            logger.warn('Order not found', { orderId: req.params.id });
            return res.status(404).json({ error: 'Order not found' });
        }
        return res.json(order);
    } catch (error) {
        logger.error('Failed to fetch order by ID', {
            orderId: req.params.id,
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) {
            logger.warn('Order not found for status update', { orderId: req.params.id });
            return res.status(404).json({ error: 'Order not found' });
        }

        await order.update({ status });
        logger.info('Order status updated', { orderId: order.id, status });
        return res.json(order);
    } catch (error) {
        logger.error('Failed to update order status', {
            orderId: req.params.id,
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

module.exports = { createOrder, getAllOrders, getOrderById, updateOrderStatus };
