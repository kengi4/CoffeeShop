const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { validate } = require('../middlewares/validate');
const userController = require('../controllers/userController');

const userSchema = Joi.object({
    telegramId: Joi.string().allow('', null),
    name: Joi.string().required(),
    phone: Joi.string().allow('', null),
    role: Joi.string().valid('Client', 'Admin'),
});

const loginSchema = Joi.object({
    telegramId: Joi.string().required(),
    name: Joi.string().required(),
    phone: Joi.string().allow('', null),
    role: Joi.string().valid('Client', 'Admin'),
});

router.get('/', userController.getAllUsers);
router.post('/login', validate(loginSchema), userController.loginUser);
router.post('/', validate(userSchema), userController.createUser);
router.get('/:id', userController.getUserById);

module.exports = router;
