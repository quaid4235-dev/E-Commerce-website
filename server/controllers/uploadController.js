const asyncHandler = require('../utils/asyncHandler');

// @desc    Upload product images via Multer
// @route   POST /api/upload
// @access  Private/Admin
const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please select at least one valid image file to upload');
  }

  const urls = req.files.map((file) => `/uploads/${file.filename}`);

  res.status(201).json({
    success: true,
    message: `${urls.length} image(s) uploaded successfully`,
    data: {
      urls,
    },
  });
});

module.exports = { uploadImages };
