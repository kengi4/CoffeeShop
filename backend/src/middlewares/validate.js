const logger = require('../config/logger');

const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            logger.warn('Request payload validation failed', {
                error: error.details[0].message,
                method: req.method,
                url: req.originalUrl,
                ip: req.ip,
            });
            return res.status(400).json({ error: error.details[0].message });
        }
        next();
    };
};

module.exports = { validate };
