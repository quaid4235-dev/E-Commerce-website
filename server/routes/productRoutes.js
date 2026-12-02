const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const validateRequest = require('../middleware/validationMiddleware');
const { productValidator } = require('../validators/productValidator');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', protect, adminOnly, productValidator, validateRequest, createProduct);
router.put('/:id', protect, adminOnly, productValidator, validateRequest, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
