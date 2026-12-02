const { body } = require('express-validator');

const PAKISTAN_PHONE_REGEX = /^(\+92|0)?3\d{9}$|^(\+92|0)?[2-9]\d{8,10}$/;

const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be between 6 and 128 characters'),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(PAKISTAN_PHONE_REGEX)
    .withMessage('Please enter a valid Pakistani phone number (e.g., 03001234567 or +923001234567)'),
  body('address.fullName')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Recipient name must be between 2 and 80 characters'),
  body('address.phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(PAKISTAN_PHONE_REGEX)
    .withMessage('Please enter a valid Pakistani phone number'),
  body('address.address')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 5, max: 250 })
    .withMessage('Street address must be between 5 and 250 characters'),
  body('address.city')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('City must be between 2 and 80 characters'),
  body('address.province')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Province must be between 2 and 80 characters'),
  body('address.postalCode')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^\d{5}$/)
    .withMessage('Postal code must be a 5-digit Pakistani postal code'),
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6, max: 128 })
    .withMessage('New password must be between 6 and 128 characters'),
];

module.exports = {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
  PAKISTAN_PHONE_REGEX,
};
