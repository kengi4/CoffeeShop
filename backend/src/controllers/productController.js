const { Product } = require('../models');
const logger = require('../config/logger');

const getAllProducts = async (req, res) => {
    try {
        const products = await Product.findAll({ where: { isAvailable: true } });
        res.json(products);
    } catch (error) {
        logger.error('Failed to fetch products', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        res.status(500).json({ error: error.message });
    }
};

const getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            logger.warn('Product not found', {
                productId: req.params.id,
                method: req.method,
                url: req.originalUrl,
                ip: req.ip,
            });
            return res.status(404).json({ error: 'Product not found' });
        }
        return res.json(product);
    } catch (error) {
        logger.error('Failed to fetch product by ID', {
            productId: req.params.id,
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        logger.info('Product created', { productId: product.id, name: product.name });
        res.status(201).json(product);
    } catch (error) {
        logger.error('Failed to create product', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        res.status(500).json({ error: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            logger.warn('Product not found for update', { productId: req.params.id });
            return res.status(404).json({ error: 'Product not found' });
        }

        await product.update(req.body);
        logger.info('Product updated', { productId: product.id });
        return res.json(product);
    } catch (error) {
        logger.error('Failed to update product', {
            productId: req.params.id,
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            logger.warn('Product not found for deletion', { productId: req.params.id });
            return res.status(404).json({ error: 'Product not found' });
        }

        await product.destroy();
        logger.info('Product deleted', { productId: req.params.id });
        return res.status(204).send();
    } catch (error) {
        logger.error('Failed to delete product', {
            productId: req.params.id,
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
        });
        return res.status(500).json({ error: error.message });
    }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct };
