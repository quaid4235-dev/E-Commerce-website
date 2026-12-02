const express = require('express');
const {
  getDashboardStats,
  getAdminProducts,
  getAdminProductById,
  getAdminCategories,
  getAdminOrders,
  updateOrderStatus,
  updateOrderPaymentStatus,
  getAdminCustomers,
  getAdminCustomerDetails,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const validateRequest = require('../middleware/validationMiddleware');
const {
  updateOrderStatusValidator,
  updatePaymentStatusValidator,
} = require('../validators/orderValidator');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/products', getAdminProducts);
router.get('/products/:id', getAdminProductById);
router.get('/categories', getAdminCategories);
router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateOrderStatusValidator, validateRequest, updateOrderStatus);
router.put(
  '/orders/:id/payment',
  updatePaymentStatusValidator,
  validateRequest,
  updateOrderPaymentStatus
);
router.get('/users', getAdminCustomers);
router.get('/users/:id', getAdminCustomerDetails);

module.exports = router;
