const express = require('express');
const cors = require('cors');
require('dotenv').config({ quiet: true });

const { connectDB } = require('./config/db');
const logger = require('./config/logger');
const { syncDB } = require('./models');
const requestLogger = require('./middlewares/requestLogger');

const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : true;

app.use(cors({ origin: corsOrigin }));
app.use(express.json());
app.use(requestLogger);

app.get('/', (_req, res) => {
    res.json({
        service: 'Coffee Shop API',
        status: 'ok',
        endpoints: ['/api/health', '/api/products', '/api/orders', '/api/users'],
    });
});

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);

app.use((req, res) => {
    logger.warn('Route not found', {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
    });
    res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, _next) => {
    logger.error('Unhandled server error', {
        error: err.message,
        stack: err.stack,
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
    });
    res.status(500).json({ error: 'Something broke!' });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();
    await syncDB();
    app.listen(PORT, () => {
        logger.info('Server started and listening', { port: Number(PORT) });
    });
};

if (require.main === module) {
    startServer().catch((error) => {
        logger.error('Failed to start server', {
            error: error.message,
            stack: error.stack,
        });
        process.exit(1);
    });
}

module.exports = { app, startServer };
