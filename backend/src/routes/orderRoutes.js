const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { validate } = require('../middlewares/validate');
const orderController = require('../controllers/orderController');

const orderSchema = Joi.object({
    userId: Joi.string().uuid().required(),
    items: Joi.array().items(
        Joi.object({
            productId: Joi.string().uuid().required(),
            quantity: Joi.number().integer().min(1).required()
        })
    ).min(1).required()
});

const updateStatusSchema = Joi.object({
    status: Joi.string().valid('Pending', 'Paid', 'In Progress', 'Ready', 'Completed').required()
});

router.get('/', orderController.getAllOrders);
router.post('/', validate(orderSchema), orderController.createOrder);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/status', validate(updateStatusSchema), orderController.updateOrderStatus);

module.exports = router;
