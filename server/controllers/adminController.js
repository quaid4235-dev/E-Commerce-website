const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const storeSettings = require('../config/settings');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalCustomers,
    totalOrders,
    pendingOrders,
    salesAgg,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Order.countDocuments(),
    Order.countDocuments({ status: 'pending' }),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$totalAmount' },
          paidSales: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0],
            },
          },
        },
      },
    ]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6),
    Product.find({ stock: { $lte: storeSettings.lowStockThreshold } })
      .populate('category', 'name')
      .sort({ stock: 1 })
      .limit(8),
  ]);

  const totalSales = salesAgg[0]?.totalSales || 0;
  const paidSales = salesAgg[0]?.paidSales || 0;

  res.status(200).json({
    success: true,
    message: 'Dashboard statistics retrieved successfully',
    data: {
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        pendingOrders,
        totalSales,
        paidSales,
      },
      recentOrders,
      lowStockProducts,
    },
  });
});

// @desc    Get all products for admin management
// @route   GET /api/admin/products
// @access  Private/Admin
const getAdminProducts = asyncHandler(async (req, res) => {
  const { search = '', category = '', status = '', page = 1, limit = 15 } = req.query;

  const query = {};
  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [{ name: regex }, { sku: regex }];
  }

  if (category && category !== 'all' && mongoose.Types.ObjectId.isValid(category)) {
    query.category = category;
  }

  if (status === 'active') query.isActive = true;
  if (status === 'inactive') query.isActive = false;
  if (status === 'low_stock') query.stock = { $lte: storeSettings.lowStockThreshold };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    message: 'Admin products retrieved successfully',
    data: {
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// @desc    Get single product by ID for editing (Admin - includes inactive products)
// @route   GET /api/admin/products/:id
// @access  Private/Admin
const getAdminProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const product = await Product.findById(id).populate('category', 'name slug');
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.status(200).json({
    success: true,
    message: 'Product retrieved successfully',
    data: {
      product,
    },
  });
});

// @desc    Get all categories with product counts for admin management
// @route   GET /api/admin/categories
// @access  Private/Admin
const getAdminCategories = asyncHandler(async (req, res) => {
  const [categories, productCounts] = await Promise.all([
    Category.find().sort({ createdAt: -1 }).lean(),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(productCounts.map((item) => [String(item._id), item.count]));
  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    message: 'Admin categories retrieved successfully',
    data: {
      categories: enriched,
    },
  });
});

// @desc    Get all orders with search, filter, and pagination (Admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAdminOrders = asyncHandler(async (req, res) => {
  const { search = '', status = '', paymentStatus = '', page = 1, limit = 15 } = req.query;

  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }
  if (paymentStatus && paymentStatus !== 'all') {
    query.paymentStatus = paymentStatus;
  }
  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { orderNumber: regex },
      { 'shippingAddress.fullName': regex },
      { 'shippingAddress.email': regex },
      { 'shippingAddress.phone': regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    message: 'Admin orders retrieved successfully',
    data: {
      orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// @desc    Update order status with transition validation & safe one-time stock restore
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status: newStatus } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid order ID');
  }

  const order = await Order.findById(id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const allowedNext = storeSettings.orderStatusTransitions[order.status] || [];
  if (!allowedNext.includes(newStatus)) {
    res.status(400);
    throw new Error(
      `Invalid status transition from "${order.status}" to "${newStatus}"`
    );
  }

  if (newStatus === 'cancelled' && order.status !== 'cancelled') {
    const cancelledOrder = await Order.findOneAndUpdate(
      { _id: order._id, stockRestored: false },
      { $set: { status: 'cancelled', stockRestored: true } },
      { new: true }
    ).populate('user', 'name email phone');

    if (!cancelledOrder) {
      const current = await Order.findById(order._id).populate('user', 'name email phone');
      return res.status(200).json({
        success: true,
        message: 'Order already cancelled',
        data: { order: current },
      });
    }

    for (const item of cancelledOrder.items) {
      if (item.product) {
        await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Order cancelled and stock restored',
      data: { order: cancelledOrder },
    });
  }

  order.status = newStatus;
  await order.save();
  await order.populate('user', 'name email phone');

  res.status(200).json({
    success: true,
    message: `Order status updated to "${newStatus}"`,
    data: {
      order,
    },
  });
});

// @desc    Update order payment status (Admin)
// @route   PUT /api/admin/orders/:id/payment
// @access  Private/Admin
const updateOrderPaymentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { paymentStatus } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid order ID');
  }

  const order = await Order.findById(id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.status === 'cancelled' && paymentStatus === 'paid') {
    res.status(400);
    throw new Error('Cannot mark a cancelled order as paid');
  }

  order.paymentStatus = paymentStatus;
  await order.save();
  await order.populate('user', 'name email phone');

  res.status(200).json({
    success: true,
    message: `Payment status updated to "${paymentStatus}"`,
    data: {
      order,
    },
  });
});

// @desc    Get paginated customers with order counts (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAdminCustomers = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 15 } = req.query;

  const query = { role: 'user' };
  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [customers, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    User.countDocuments(query),
  ]);

  const customerIds = customers.map((c) => c._id);
  const orderStats = await Order.aggregate([
    { $match: { user: { $in: customerIds } } },
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: {
            $cond: [{ $ne: ['$status', 'cancelled'] }, '$totalAmount', 0],
          },
        },
      },
    },
  ]);

  const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
  const enrichedCustomers = customers.map((customer) => {
    const st = statsMap.get(String(customer._id));
    return {
      ...customer,
      totalOrders: st?.orderCount || 0,
      totalSpent: st?.totalSpent || 0,
    };
  });

  res.status(200).json({
    success: true,
    message: 'Customers retrieved successfully',
    data: {
      customers: enrichedCustomers,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// @desc    Get single customer details and order history (Admin)
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getAdminCustomerDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid customer ID');
  }

  const customer = await User.findById(id).select('-password').lean();
  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    message: 'Customer details retrieved successfully',
    data: {
      customer,
      orders,
    },
  });
});

module.exports = {
  getDashboardStats,
  getAdminProducts,
  getAdminProductById,
  getAdminCategories,
  getAdminOrders,
  updateOrderStatus,
  updateOrderPaymentStatus,
  getAdminCustomers,
  getAdminCustomerDetails,
};
