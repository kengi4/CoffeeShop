const { User } = require('../models');

const getAllUsers = async (_req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'telegramId', 'name', 'role', 'loyaltyPoints', 'createdAt'],
            order: [['createdAt', 'DESC']],
        });
        return res.status(200).json(users);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const loginUser = async (req, res) => {
    try {
        const { telegramId, name, phone, role } = req.body;
        const [user] = await User.findOrCreate({
            where: { telegramId },
            defaults: {
                name,
                phone: phone || null,
                role: role || 'Client',
            },
        });
        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const createUser = async (req, res) => {
    try {
        const user = await User.create(req.body);
        return res.status(201).json(user);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        return res.json(user);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports = { getAllUsers, loginUser, createUser, getUserById };
