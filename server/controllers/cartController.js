const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { calculateOrderTotals } = require('../utils/currency');
const storeSettings = require('../config/settings');

const buildCartPayload = async (cartDoc) => {
  if (!cartDoc) {
    return {
      items: [],
      itemCount: 0,
      subtotal: 0,
      shippingFee: 0,
      discount: 0,
      totalAmount: 0,
      freeShippingThreshold: storeSettings.freeShippingThreshold,
      hasUnavailableItems: false,
    };
  }

  await cartDoc.populate({
    path: 'items.product',
    select: 'name slug price originalPrice images stock isActive sku category',
    populate: { path: 'category', select: 'name slug' },
  });

  // Drop deleted product references that no longer exist in DB
  const validEntries = cartDoc.items.filter((entry) => entry.product !== null);
  if (validEntries.length !== cartDoc.items.length) {
    cartDoc.items = validEntries.map((entry) => ({
      product: entry.product._id,
      quantity: entry.quantity,
    }));
    await cartDoc.save();
  }

  let hasUnavailableItems = false;

  const formattedItems = validEntries.map((entry) => {
    const prod = entry.product;
    const isAvailable = Boolean(prod.isActive && prod.stock > 0);
    const exceedsStock = entry.quantity > prod.stock;
    if (!isAvailable || exceedsStock) {
      hasUnavailableItems = true;
    }

    const subtotal = prod.price * entry.quantity;

    return {
      product: {
        _id: prod._id,
        name: prod.name,
        slug: prod.slug,
        price: prod.price,
        originalPrice: prod.originalPrice,
        images: prod.images,
        stock: prod.stock,
        isActive: prod.isActive,
        sku: prod.sku,
        category: prod.category,
      },
      quantity: entry.quantity,
      subtotal,
      isAvailable,
      exceedsStock,
    };
  });

  const totalsInput = formattedItems
    .filter((item) => item.product.isActive)
    .map((item) => ({
      price: item.product.price,
      quantity: item.quantity,
    }));

  const totals = calculateOrderTotals(totalsInput);
  const itemCount = formattedItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: formattedItems,
    itemCount,
    subtotal: totals.subtotal,
    shippingFee: totals.shippingFee,
    discount: totals.discount,
    totalAmount: totals.totalAmount,
    freeShippingThreshold: storeSettings.freeShippingThreshold,
    hasUnavailableItems,
  };
};

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const cartData = await buildCartPayload(cart);

  res.status(200).json({
    success: true,
    message: 'Cart retrieved successfully',
    data: {
      cart: cartData,
    },
  });
});

// @desc    Add product to cart or increment quantity
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = parseInt(quantity, 10) || 1;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found or is currently unavailable');
  }

  if (product.stock <= 0) {
    res.status(400);
    throw new Error(`"${product.name}" is currently out of stock`);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) => item.product.toString() === product._id.toString()
  );

  const currentQty = existingIndex > -1 ? cart.items[existingIndex].quantity : 0;
  const newQty = currentQty + qty;

  if (newQty > product.stock) {
    res.status(400);
    throw new Error(
      `Only ${product.stock} unit(s) of "${product.name}" available in stock`
    );
  }

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity = newQty;
  } else {
    cart.items.push({ product: product._id, quantity: qty });
  }

  await cart.save();
  const cartData = await buildCartPayload(cart);

  res.status(200).json({
    success: true,
    message: `"${product.name}" added to cart`,
    data: {
      cart: cartData,
    },
  });
});

// @desc    Update quantity of a specific product in cart
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const qty = parseInt(req.body.quantity, 10);

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found or no longer available');
  }

  if (qty > product.stock) {
    res.status(400);
    throw new Error(
      `Only ${product.stock} unit(s) of "${product.name}" available in stock`
    );
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
  if (itemIndex === -1) {
    res.status(404);
    throw new Error('Product is not in your cart');
  }

  cart.items[itemIndex].quantity = qty;
  await cart.save();

  const cartData = await buildCartPayload(cart);

  res.status(200).json({
    success: true,
    message: 'Cart quantity updated',
    data: {
      cart: cartData,
    },
  });
});

// @desc    Remove a single product from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const initialLength = cart.items.length;
  cart.items = cart.items.filter((item) => item.product.toString() !== productId);

  if (cart.items.length === initialLength) {
    res.status(404);
    throw new Error('Product is not in your cart');
  }

  await cart.save();
  const cartData = await buildCartPayload(cart);

  res.status(200).json({
    success: true,
    message: 'Item removed from cart',
    data: {
      cart: cartData,
    },
  });
});

// @desc    Clear all items in current user's cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  } else {
    cart.items = [];
    await cart.save();
  }

  const cartData = await buildCartPayload(cart);

  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully',
    data: {
      cart: cartData,
    },
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
