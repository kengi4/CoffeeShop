const { Sequelize } = require('sequelize');
require('dotenv').config({ quiet: true });
const logger = require('./logger');

const useSsl = process.env.DB_SSL === 'true' || (process.env.NODE_ENV === 'production' && Boolean(process.env.DATABASE_URL));

const commonOptions = {
    dialect: 'postgres',
    logging: false,
    ...(useSsl
        ? {
              dialectOptions: {
                  ssl: {
                      require: true,
                      rejectUnauthorized: false,
                  },
              },
          }
        : {}),
};

const sequelize = process.env.DATABASE_URL
    ? new Sequelize(process.env.DATABASE_URL, commonOptions)
    : new Sequelize(
          process.env.DB_NAME || 'coffee_shop_db',
          process.env.DB_USER || 'postgres',
          process.env.DB_PASSWORD || 'root',
          {
              ...commonOptions,
              host: process.env.DB_HOST || 'localhost',
              port: Number(process.env.DB_PORT) || 5432,
          }
      );

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        logger.info('PostgreSQL database connected successfully', {
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 5432,
            database: process.env.DB_NAME || 'coffee_shop_db',
        });
    } catch (error) {
        logger.error('Unable to connect to PostgreSQL database', {
            error: error.message,
            stack: error.stack,
        });
        throw error;
    }
};

module.exports = { sequelize, connectDB };
