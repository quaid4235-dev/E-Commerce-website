const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

// @desc    Register a new customer account
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email address already exists');
  }

  // Public registration always assigns 'user' role
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password,
    role: 'user',
  });

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

// @desc    Get currently authenticated user profile
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User profile retrieved successfully',
    data: {
      user: req.user.toSafeJSON(),
    },
  });
});

// @desc    Update authenticated user's profile and saved shipping address
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const { name, phone, address } = req.body;

  if (name !== undefined) {
    user.name = String(name).trim();
  }
  if (phone !== undefined) {
    user.phone = String(phone).trim();
  }
  if (address && typeof address === 'object') {
    user.address = {
      fullName: address.fullName !== undefined ? String(address.fullName).trim() : user.address?.fullName || '',
      phone: address.phone !== undefined ? String(address.phone).trim() : user.address?.phone || '',
      address: address.address !== undefined ? String(address.address).trim() : user.address?.address || '',
      city: address.city !== undefined ? String(address.city).trim() : user.address?.city || '',
      province: address.province !== undefined ? String(address.province).trim() : user.address?.province || '',
      postalCode: address.postalCode !== undefined ? String(address.postalCode).trim() : user.address?.postalCode || '',
    };
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: user.toSafeJSON(),
    },
  });
});

// @desc    Update authenticated user's password
// @route   PUT /api/auth/password
// @access  Private
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    res.status(400);
    throw new Error('Current password is incorrect');
  }

  if (currentPassword === newPassword) {
    res.status(400);
    throw new Error('New password must be different from your current password');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
});

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  updatePassword,
};
