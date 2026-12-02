const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
const createSlug = require('../utils/slugify');

const removeOrphanedLocalUploads = async (removedUrls = []) => {
  const uploadPrefix = '/uploads/';
  for (const url of removedUrls) {
    if (typeof url !== 'string' || !url.startsWith(uploadPrefix)) continue;
    const stillUsed = await Product.exists({ images: url });
    if (!stillUsed) {
      const safeFileName = path.basename(url);
      const filePath = path.join(__dirname, '..', 'uploads', safeFileName);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
          if (err) console.error('Failed to remove orphaned upload:', err.message);
        });
      }
    }
  }
};

// @desc    Get active products with search, filter, sort, and pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    minPrice = '',
    maxPrice = '',
    inStock = '',
    featured = '',
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const query = { isActive: true };

  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [{ name: regex }, { description: regex }, { sku: regex }];
  }

  if (category && category !== 'all') {
    if (mongoose.Types.ObjectId.isValid(category)) {
      query.category = category;
    } else {
      const catDoc = await Category.findOne({ slug: String(category).toLowerCase(), isActive: true });
      if (catDoc) {
        query.category = catDoc._id;
      } else {
        return res.status(200).json({
          success: true,
          message: 'Products retrieved successfully',
          data: {
            products: [],
            pagination: {
              page: Number(page) || 1,
              limit: Number(limit) || 12,
              total: 0,
              pages: 0,
            },
          },
        });
      }
    }
  }

  if (minPrice !== '' || maxPrice !== '') {
    query.price = {};
    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      query.price.$gte = Math.max(0, Number(minPrice));
    }
    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      query.price.$lte = Math.max(0, Number(maxPrice));
    }
  }

  if (inStock === 'true' || inStock === true) {
    query.stock = { $gt: 0 };
  }

  if (featured === 'true' || featured === true) {
    query.featured = true;
  }

  let sortOption = { createdAt: -1 };
  switch (sort) {
    case 'price_asc':
      sortOption = { price: 1, createdAt: -1 };
      break;
    case 'price_desc':
      sortOption = { price: -1, createdAt: -1 };
      break;
    case 'name_asc':
      sortOption = { name: 1 };
      break;
    case 'newest':
    default:
      sortOption = { createdAt: -1 };
      break;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    message: 'Products retrieved successfully',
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

// @desc    Get single active product by ID or slug
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let product;

  if (mongoose.Types.ObjectId.isValid(id)) {
    product = await Product.findOne({ _id: id, isActive: true }).populate('category', 'name slug');
  } else {
    product = await Product.findOne({ slug: id, isActive: true }).populate('category', 'name slug');
  }

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const relatedProducts = await Product.find({
    category: product.category?._id || product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate('category', 'name slug')
    .limit(4)
    .sort({ featured: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Product retrieved successfully',
    data: {
      product,
      relatedProducts,
    },
  });
});

// @desc    Create a new product (Admin)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    originalPrice,
    category,
    images,
    sku,
    stock,
    featured,
    isActive,
  } = req.body;

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    res.status(404);
    throw new Error('Selected category does not exist');
  }

  const normalizedSku = String(sku).trim().toUpperCase();
  const skuExists = await Product.findOne({ sku: normalizedSku });
  if (skuExists) {
    res.status(409);
    throw new Error(`A product with SKU "${normalizedSku}" already exists`);
  }

  const cleanImages =
    Array.isArray(images) && images.length > 0
      ? images.map((img) => String(img).trim()).filter(Boolean)
      : ['/images/placeholder-product.svg'];

  const baseSlug = `${createSlug(name)}-${normalizedSku.toLowerCase()}`;
  const slugConflict = await Product.findOne({ slug: baseSlug });
  const finalSlug = slugConflict ? `${baseSlug}-${Date.now()}` : baseSlug;

  const product = await Product.create({
    name: String(name).trim(),
    slug: finalSlug,
    description: String(description).trim(),
    price: Number(price),
    originalPrice:
      originalPrice !== undefined && originalPrice !== null && originalPrice !== ''
        ? Number(originalPrice)
        : null,
    category,
    images: cleanImages,
    sku: normalizedSku,
    stock: parseInt(stock, 10),
    featured: Boolean(featured),
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  const populated = await product.populate('category', 'name slug');

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: {
      product: populated,
    },
  });
});

// @desc    Update a product (Admin)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const {
    name,
    description,
    price,
    originalPrice,
    category,
    images,
    sku,
    stock,
    featured,
    isActive,
  } = req.body;

  if (category) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      res.status(404);
      throw new Error('Selected category does not exist');
    }
    product.category = category;
  }

  if (sku) {
    const normalizedSku = String(sku).trim().toUpperCase();
    if (normalizedSku !== product.sku) {
      const skuExists = await Product.findOne({ sku: normalizedSku, _id: { $ne: product._id } });
      if (skuExists) {
        res.status(409);
        throw new Error(`Another product already uses SKU "${normalizedSku}"`);
      }
      product.sku = normalizedSku;
    }
  }

  const previousImages = [...(product.images || [])];

  if (name !== undefined) product.name = String(name).trim();
  if (description !== undefined) product.description = String(description).trim();
  if (price !== undefined) product.price = Number(price);
  if (originalPrice !== undefined) {
    product.originalPrice =
      originalPrice !== null && originalPrice !== '' ? Number(originalPrice) : null;
  }
  if (stock !== undefined) product.stock = parseInt(stock, 10);
  if (featured !== undefined) product.featured = Boolean(featured);
  if (isActive !== undefined) product.isActive = Boolean(isActive);

  if (Array.isArray(images)) {
    const cleanImages = images.map((img) => String(img).trim()).filter(Boolean);
    product.images = cleanImages.length > 0 ? cleanImages : ['/images/placeholder-product.svg'];
  }

  await product.save();
  const populated = await product.populate('category', 'name slug');

  const removedImages = previousImages.filter((img) => !product.images.includes(img));
  if (removedImages.length > 0) {
    await removeOrphanedLocalUploads(removedImages);
  }

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: {
      product: populated,
    },
  });
});

// @desc    Delete a product safely (Admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const removedImages = [...(product.images || [])];
  await Product.deleteOne({ _id: product._id });
  await removeOrphanedLocalUploads(removedImages);

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
