const express = require('express');
const router = express.Router();
const { validate } = require('../middlewares/validate');
const productController = require('../controllers/productController');
const { productSchema } = require('../validators/productSchema');

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', validate(productSchema), productController.createProduct);
router.put('/:id', validate(productSchema), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;
