const Joi = require('joi');

const productSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    description: Joi.string().max(500).allow('', null),
    price: Joi.number().positive().required(),
    imageUrl: Joi.string().uri().allow('', null),
    isAvailable: Joi.boolean(),
});

module.exports = { productSchema };
