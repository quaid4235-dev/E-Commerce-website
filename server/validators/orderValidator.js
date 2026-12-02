const { body } = require('express-validator');
const storeSettings = require('../config/settings');
const { PAKISTAN_PHONE_REGEX } = require('./authValidator');

const createOrderValidator = [
  body('shippingAddress.fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('shippingAddress.email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('shippingAddress.phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(PAKISTAN_PHONE_REGEX)
    .withMessage('Please enter a valid Pakistani phone number (e.g., 03001234567)'),
  body('shippingAddress.address')
    .trim()
    .notEmpty()
    .withMessage('Street address is required')
    .isLength({ min: 5, max: 250 })
    .withMessage('Street address must be between 5 and 250 characters'),
  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('City is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('City must be between 2 and 80 characters'),
  body('shippingAddress.province')
    .trim()
    .notEmpty()
    .withMessage('Province is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Province must be between 2 and 80 characters'),
  body('shippingAddress.postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required')
    .matches(/^\d{5}$/)
    .withMessage('Postal code must be 5 digits (e.g., 54000)'),
  body('shippingAddress.instructions')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 300 })
    .withMessage('Delivery instructions cannot exceed 300 characters'),
  body('paymentMethod')
    .optional()
    .isIn(storeSettings.allowedPaymentMethods)
    .withMessage('Unsupported payment method'),
  body('idempotencyKey')
    .optional({ checkFalsy: true })
    .isString()
    .isLength({ max: 120 })
    .withMessage('Invalid idempotency key'),
];

const updateOrderStatusValidator = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Order status is required')
    .isIn(storeSettings.allowedOrderStatuses)
    .withMessage('Invalid order status'),
];

const updatePaymentStatusValidator = [
  body('paymentStatus')
    .trim()
    .notEmpty()
    .withMessage('Payment status is required')
    .isIn(storeSettings.allowedPaymentStatuses)
    .withMessage('Invalid payment status'),
];

const cartItemValidator = [
  body('productId')
    .notEmpty()
    .withMessage('Product ID is required')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 999 })
    .withMessage('Quantity must be a positive whole number'),
];

const cartQuantityValidator = [
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1, max: 999 })
    .withMessage('Quantity must be a positive whole number'),
];

module.exports = {
  createOrderValidator,
  updateOrderStatusValidator,
  updatePaymentStatusValidator,
  cartItemValidator,
  cartQuantityValidator,
};
