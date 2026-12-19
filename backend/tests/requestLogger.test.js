const EventEmitter = require('events');
const logger = require('../src/config/logger');
const requestLogger = require('../src/middlewares/requestLogger');

describe('requestLogger middleware (AAA)', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('logs INFO with method, url, and client ip on incoming 200 request', () => {
        // Arrange
        const infoSpy = jest.spyOn(logger, 'info').mockImplementation(() => logger);
        const req = { method: 'GET', originalUrl: '/api/products', ip: '127.0.0.1' };
        const res = new EventEmitter();
        res.statusCode = 200;
        const next = jest.fn();

        // Act
        requestLogger(req, res, next);
        res.emit('finish');

        // Assert
        expect(next).toHaveBeenCalledTimes(1);
        expect(infoSpy).toHaveBeenCalledWith('Incoming HTTP request', {
            method: 'GET',
            url: '/api/products',
            ip: '127.0.0.1',
        });
        expect(infoSpy).toHaveBeenCalledWith(
            'HTTP request completed',
            expect.objectContaining({
                method: 'GET',
                url: '/api/products',
                ip: '127.0.0.1',
                statusCode: 200,
            })
        );
    });

    test('logs ERROR when response finishes with 500 status code', () => {
        // Arrange
        jest.spyOn(logger, 'info').mockImplementation(() => logger);
        const errorSpy = jest.spyOn(logger, 'error').mockImplementation(() => logger);
        const req = { method: 'GET', originalUrl: '/api/products/non-existent-id', ip: '127.0.0.1' };
        const res = new EventEmitter();
        res.statusCode = 500;
        const next = jest.fn();

        // Act
        requestLogger(req, res, next);
        res.emit('finish');

        // Assert
        expect(errorSpy).toHaveBeenCalledWith(
            'HTTP request completed with server error',
            expect.objectContaining({
                method: 'GET',
                url: '/api/products/non-existent-id',
                statusCode: 500,
            })
        );
    });
});
