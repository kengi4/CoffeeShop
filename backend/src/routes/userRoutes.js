const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { validate } = require('../middlewares/validate');
const userController = require('../controllers/userController');

const userSchema = Joi.object({
    telegramId: Joi.string().allow('', null),
    name: Joi.string().required(),
    phone: Joi.string().allow('', null),
    role: Joi.string().valid('Client', 'Admin')
});

router.post('/', validate(userSchema), userController.createUser);
router.get('/:id', userController.getUserById);

module.exports = router;
