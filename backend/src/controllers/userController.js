const { User } = require('../models');
const logger = require('../config/logger');

const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'telegramId', 'name', 'role', 'loyaltyPoints', 'createdAt'],
            order: [['createdAt', 'DESC']],
        });
        return res.status(200).json(users);
    } catch (error) {
        logger.error('Failed to fetch users', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

const loginUser = async (req, res) => {
    try {
        const { telegramId, name, phone, role } = req.body;
        const [user, created] = await User.findOrCreate({
            where: { telegramId },
            defaults: {
                name,
                phone: phone || null,
                role: role || 'Client',
            },
        });
        logger.info('User authenticated', { userId: user.id, role: user.role, created });
        return res.status(200).json(user);
    } catch (error) {
        logger.error('Failed to authenticate user', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

const createUser = async (req, res) => {
    try {
        const user = await User.create(req.body);
        logger.info('User created', { userId: user.id, role: user.role });
        return res.status(201).json(user);
    } catch (error) {
        logger.error('Failed to create user', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            logger.warn('User not found', { userId: req.params.id });
            return res.status(404).json({ error: 'User not found' });
        }
        return res.json(user);
    } catch (error) {
        logger.error('Failed to fetch user by ID', {
            userId: req.params.id,
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

module.exports = { getAllUsers, loginUser, createUser, getUserById };
