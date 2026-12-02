const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { calculateOrderTotals } = require('../utils/currency');

const generateOrderNumber = () => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CA-${datePart}-${randomPart}`;
};

const rollbackStockReservations = async (reservedItems = []) => {
  for (const item of reservedItems) {
    try {
      await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } });
    } catch (rollbackErr) {
      console.error(`Failed to rollback stock for product ${item.productId}:`, rollbackErr);
    }
  }
};

// @desc    Create a new order from user's database cart
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = 'COD', idempotencyKey } = req.body;

  // Prevent duplicate submission if idempotencyKey already produced an order
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({
      user: req.user._id,
      idempotencyKey: String(idempotencyKey),
    });
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        message: 'Order already placed',
        data: {
          order: existingOrder,
        },
      });
    }
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || !cart.items || cart.items.length === 0) {
    res.status(400);
    throw new Error('Your shopping cart is empty');
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  // Validate active status & stock availability before attempting atomic reservations
  for (const cartItem of cart.items) {
    const product = productMap.get(cartItem.product.toString());
    if (!product || !product.isActive) {
      res.status(400);
      throw new Error('One or more items in your cart are no longer available');
    }
    if (product.stock < cartItem.quantity) {
      res.status(400);
      throw new Error(
        `Insufficient stock for "${product.name}". Available: ${product.stock}, requested: ${cartItem.quantity}`
      );
    }
  }

  // Atomically decrement stock per item; track reserved items for safe compensating rollback
  const reservedItems = [];
  const orderItems = [];

  try {
    for (const cartItem of cart.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: cartItem.product,
          isActive: true,
          stock: { $gte: cartItem.quantity },
        },
        {
          $inc: { stock: -cartItem.quantity },
        },
        { new: true }
      );

      if (!updatedProduct) {
        const currentProduct = await Product.findById(cartItem.product);
        const label = currentProduct ? currentProduct.name : 'Selected product';
        const available = currentProduct ? currentProduct.stock : 0;
        throw new Error(
          `Insufficient stock for "${label}". Currently available: ${available}`
        );
      }

      reservedItems.push({
        productId: updatedProduct._id,
        quantity: cartItem.quantity,
      });

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image:
          Array.isArray(updatedProduct.images) && updatedProduct.images.length > 0
            ? updatedProduct.images[0]
            : '/images/placeholder-product.svg',
        price: updatedProduct.price,
        quantity: cartItem.quantity,
        subtotal: updatedProduct.price * cartItem.quantity,
      });
    }

    const totals = calculateOrderTotals(orderItems);

    const orderPayload = {
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: String(shippingAddress.fullName).trim(),
        email: String(shippingAddress.email).trim().toLowerCase(),
        phone: String(shippingAddress.phone).trim(),
        address: String(shippingAddress.address).trim(),
        city: String(shippingAddress.city).trim(),
        province: String(shippingAddress.province).trim(),
        postalCode: String(shippingAddress.postalCode).trim(),
        instructions: shippingAddress.instructions
          ? String(shippingAddress.instructions).trim()
          : '',
      },
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      discount: totals.discount,
      totalAmount: totals.totalAmount,
      paymentMethod,
      paymentStatus: 'unpaid',
      status: 'pending',
      stockRestored: false,
    };

    if (idempotencyKey) {
      orderPayload.idempotencyKey = String(idempotencyKey);
    }

    const order = await Order.create(orderPayload);

    // Clear database cart only after order creation succeeds
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: {
        order,
      },
    });
  } catch (error) {
    await rollbackStockReservations(reservedItems);

    // If concurrent duplicate idempotency key raced, return the created order cleanly
    if (error.code === 11000 && idempotencyKey) {
      const existingOrder = await Order.findOne({
        user: req.user._id,
        idempotencyKey: String(idempotencyKey),
      });
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          message: 'Order already placed',
          data: { order: existingOrder },
        });
      }
    }

    if (!res.statusCode || res.statusCode === 200) {
      res.status(400);
    }
    throw error;
  }
});

// @desc    Get current customer's orders
// @route   GET /api/orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const query = { user: req.user._id };

  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Order.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    message: 'Orders retrieved successfully',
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

// @desc    Get single order by ID (owner or admin only)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid order ID');
  }

  const order = await Order.findById(id).populate('user', 'name email phone');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const isOwner = order.user && order.user._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('You are not authorized to view this order');
  }

  res.status(200).json({
    success: true,
    message: 'Order retrieved successfully',
    data: {
      order,
    },
  });
});

// @desc    Cancel an eligible customer order and restore stock once
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelMyOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid order ID');
  }

  const order = await Order.findById(id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You are not authorized to cancel this order');
  }

  if (!['pending', 'processing'].includes(order.status)) {
    res.status(400);
    throw new Error(`Orders with status "${order.status}" cannot be cancelled`);
  }

  // Atomic check-and-set ensures stock is restored at most once
  const cancelledOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      status: { $in: ['pending', 'processing'] },
      stockRestored: false,
    },
    {
      $set: {
        status: 'cancelled',
        stockRestored: true,
      },
    },
    { new: true }
  );

  if (!cancelledOrder) {
    res.status(400);
    throw new Error('This order has already been cancelled or updated');
  }

  for (const item of cancelledOrder.items) {
    if (item.product) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
    }
  }

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully and stock restored',
    data: {
      order: cancelledOrder,
    },
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
};
