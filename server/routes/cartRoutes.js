const express = require('express');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validationMiddleware');
const { cartItemValidator, cartQuantityValidator } = require('../validators/orderValidator');

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', cartItemValidator, validateRequest, addToCart);
router.put('/:productId', cartQuantityValidator, validateRequest, updateCartItem);
router.delete('/:productId', removeFromCart);
router.delete('/', clearCart);

module.exports = router;
