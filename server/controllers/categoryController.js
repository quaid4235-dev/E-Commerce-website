const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const createSlug = require('../utils/slugify');

// @desc    Get all active categories for storefront
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });

  res.status(200).json({
    success: true,
    message: 'Categories retrieved successfully',
    data: {
      categories,
    },
  });
});

// @desc    Get single category by ID or slug
// @route   GET /api/categories/:id
// @access  Public
const getCategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let category;

  if (mongoose.Types.ObjectId.isValid(id)) {
    category = await Category.findById(id);
  } else {
    category = await Category.findOne({ slug: String(id).toLowerCase() });
  }

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  res.status(200).json({
    success: true,
    message: 'Category retrieved successfully',
    data: {
      category,
    },
  });
});

// @desc    Create category (Admin)
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, slug: providedSlug, description, image, isActive } = req.body;
  const trimmedName = String(name).trim();
  const slug = createSlug(providedSlug || trimmedName);

  if (!slug) {
    res.status(400);
    throw new Error('A valid category slug could not be generated');
  }

  const existing = await Category.findOne({
    $or: [{ name: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }, { slug }],
  });

  if (existing) {
    res.status(409);
    throw new Error('A category with this name or slug already exists');
  }

  const category = await Category.create({
    name: trimmedName,
    slug,
    description: description ? String(description).trim() : '',
    image: image && String(image).trim() ? String(image).trim() : '/images/category-default.svg',
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: {
      category,
    },
  });
});

// @desc    Update category (Admin)
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid category ID');
  }

  const category = await Category.findById(id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const { name, slug: providedSlug, description, image, isActive } = req.body;
  const trimmedName = String(name).trim();
  let updatedSlug;
  if (providedSlug === undefined && trimmedName === category.name && category.slug) {
    updatedSlug = category.slug;
  } else {
    updatedSlug = createSlug(providedSlug && String(providedSlug).trim() ? providedSlug : trimmedName);
  }

  if (!updatedSlug) {
    res.status(400);
    throw new Error('A valid category slug could not be generated');
  }

  const conflict = await Category.findOne({
    _id: { $ne: category._id },
    $or: [
      { name: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      { slug: updatedSlug },
    ],
  });
  if (conflict) {
    res.status(409);
    throw new Error('Another category with this name or slug already exists');
  }

  category.name = trimmedName;
  category.slug = updatedSlug;
  if (description !== undefined) category.description = String(description).trim();
  if (image !== undefined) {
    category.image = String(image).trim() || '/images/category-default.svg';
  }
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: {
      category,
    },
  });
});

// @desc    Delete category if no products reference it (Admin)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid category ID');
  }

  const category = await Category.findById(id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const assignedCount = await Product.countDocuments({ category: category._id });
  if (assignedCount > 0) {
    res.status(400);
    throw new Error(
      `Cannot delete category "${category.name}" because ${assignedCount} product(s) are assigned to it. Reassign or delete those products first.`
    );
  }

  await Category.deleteOne({ _id: category._id });

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
  });
});

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
