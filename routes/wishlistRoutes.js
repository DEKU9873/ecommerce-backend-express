const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

// جميع routes المفضلة محمية (تحتاج تسجيل دخول)

// @route   GET /api/wishlist
// @desc    الحصول على المفضلة
// @access  Private
router.get('/', protect, wishlistController.getWishlist);

// @route   POST /api/wishlist
// @desc    إضافة منتج إلى المفضلة
// @access  Private
router.post('/', protect, wishlistController.addToWishlist);

// @route   DELETE /api/wishlist/:productId
// @desc    إزالة منتج من المفضلة
// @access  Private
router.delete('/:productId', protect, wishlistController.removeFromWishlist);

// @route   DELETE /api/wishlist
// @desc    مسح المفضلة بالكامل
// @access  Private
router.delete('/', protect, wishlistController.clearWishlist);

// @route   GET /api/wishlist/check/:productId
// @desc    التحقق من وجود منتج في المفضلة
// @access  Private
router.get('/check/:productId', protect, wishlistController.checkProductInWishlist);

module.exports = router;

