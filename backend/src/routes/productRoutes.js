const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { validate } = require('../middlewares/validate');
const productController = require('../controllers/productController');

const productSchema = Joi.object({
    name: Joi.string().required(),
    description: Joi.string().allow('', null),
    price: Joi.number().positive().required(),
    imageUrl: Joi.string().uri().allow('', null),
    isAvailable: Joi.boolean()
});

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', validate(productSchema), productController.createProduct);
router.put('/:id', validate(productSchema), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;
