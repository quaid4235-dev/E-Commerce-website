const { body } = require('express-validator');

const productValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 2, max: 160 })
    .withMessage('Product name must be between 2 and 160 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ min: 10, max: 4000 })
    .withMessage('Description must be between 10 and 4000 characters'),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('originalPrice')
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage('Original price must be a non-negative number')
    .custom((val, { req }) => {
      if (val !== undefined && val !== null && val !== '' && Number(val) < Number(req.body.price)) {
        throw new Error('Original price must be greater than or equal to selling price');
      }
      return true;
    }),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isMongoId()
    .withMessage('Invalid category ID'),
  body('sku')
    .trim()
    .notEmpty()
    .withMessage('SKU is required')
    .isLength({ min: 2, max: 40 })
    .withMessage('SKU must be between 2 and 40 characters'),
  body('stock')
    .notEmpty()
    .withMessage('Stock quantity is required')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative whole number'),
  body('images')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Images must be a non-empty array of URLs or paths'),
  body('featured').optional().isBoolean().withMessage('Featured must be a boolean'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const categoryValidator = [
  body('name')
    .isString()
    .withMessage('Category name must be text')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 60 })
    .withMessage('Category name must be between 2 and 60 characters'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text')
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('slug')
    .optional()
    .isString()
    .withMessage('Category slug must be text')
    .bail()
    .trim()
    .toLowerCase()
    .isLength({ max: 80 })
    .withMessage('Category slug cannot exceed 80 characters')
    .bail()
    .custom((value) => value === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))
    .withMessage('Category slug may contain lowercase letters, numbers, and hyphens'),
  body('image')
    .optional()
    .isString()
    .withMessage('Category image must be a URL or path')
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Category image cannot exceed 500 characters')
    .bail()
    .custom((value) => {
      if (value === '') return true;
      if (value.startsWith('/')) return true;
      try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    })
    .withMessage('Category image must be an HTTP(S) URL or root-relative path'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
    .bail()
    .toBoolean(),
];

module.exports = {
  productValidator,
  categoryValidator,
};
