const logger = require('../config/logger');

const requestLogger = (req, res, next) => {
    const startTime = Date.now();
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';

    logger.info('Incoming HTTP request', {
        method: req.method,
        url: req.originalUrl,
        ip: clientIp,
    });

    res.on('finish', () => {
        const durationMs = Date.now() - startTime;
        const meta = {
            method: req.method,
            url: req.originalUrl,
            ip: clientIp,
            statusCode: res.statusCode,
            durationMs,
        };

        if (res.statusCode >= 500) {
            logger.error('HTTP request completed with server error', meta);
        } else if (res.statusCode >= 400) {
            logger.warn('HTTP request completed with client error', meta);
        } else {
            logger.info('HTTP request completed', meta);
        }
    });

    next();
};

module.exports = requestLogger;
