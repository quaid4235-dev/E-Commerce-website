const express = require('express');
const { uploadImages } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/', protect, adminOnly, upload.array('images', 6), uploadImages);

module.exports = router;
