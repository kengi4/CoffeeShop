const path = require('path');
const fs = require('fs');
const winston = require('winston');

const isTestEnv = process.env.NODE_ENV === 'test';
const logsDir = path.resolve(__dirname, '../../logs');

if (!isTestEnv) {
    fs.mkdirSync(logsDir, { recursive: true });
}

const LEVEL_COLORS = {
    error: '\x1b[31m',
    warn: '\x1b[33m',
    info: '\x1b[32m',
    debug: '\x1b[36m',
};
const RESET_COLOR = '\x1b[0m';

const jsonFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

const consoleJsonColorFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }),
    winston.format.errors({ stack: true }),
    winston.format.printf((info) => {
        const { timestamp, level, message, service, ...meta } = info;
        const payload = JSON.stringify({
            timestamp,
            level,
            service,
            message,
            ...meta,
        });
        const color = LEVEL_COLORS[level] || '';
        return color ? `${color}${payload}${RESET_COLOR}` : payload;
    })
);

const transports = [
    new winston.transports.Console({
        format: consoleJsonColorFormat,
        silent: isTestEnv,
    }),
];

if (!isTestEnv) {
    transports.push(
        new winston.transports.File({
            filename: path.join(logsDir, 'error.log'),
            level: 'error',
            format: jsonFormat,
        }),
        new winston.transports.File({
            filename: path.join(logsDir, 'combined.log'),
            format: jsonFormat,
        })
    );
}

const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    defaultMeta: { service: 'coffee-shop-api' },
    format: jsonFormat,
    transports,
});

module.exports = logger;
