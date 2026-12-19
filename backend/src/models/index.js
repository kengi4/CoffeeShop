const { sequelize } = require('../config/db');
const logger = require('../config/logger');
const User = require('./user');
const Product = require('./product');
const Order = require('./order');
const OrderItem = require('./orderItem');

User.hasMany(Order, { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

const syncDB = async () => {
    await sequelize.sync({ alter: true });
    logger.info('Database schema synchronized');
};

module.exports = {
    User,
    Product,
    Order,
    OrderItem,
    syncDB,
};
