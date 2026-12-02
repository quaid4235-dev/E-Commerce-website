const Newsletter = require('../models/Newsletter');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Subscribe an email to newsletter updates
// @route   POST /api/newsletter
// @access  Public
const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    res.status(400);
    throw new Error('Please provide a valid email address');
  }

  const existing = await Newsletter.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'This email is already subscribed to our newsletter updates.',
    });
  }

  await Newsletter.create({ email: normalizedEmail });

  res.status(201).json({
    success: true,
    message: 'Thank you for subscribing! Your email has been saved for store updates.',
  });
});

module.exports = { subscribeNewsletter };
