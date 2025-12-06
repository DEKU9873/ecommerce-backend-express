const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

// جميع routes العربة محمية (تحتاج تسجيل دخول)

// @route   GET /api/cart
// @desc    الحصول على عربة التسوق
// @access  Private
router.get('/', protect, cartController.getCart);

// @route   POST /api/cart
// @desc    إضافة منتج إلى العربة
// @access  Private
router.post('/', protect, cartController.addToCart);

// @route   PUT /api/cart
// @desc    تحديث كمية منتج في العربة
// @access  Private
router.put('/', protect, cartController.updateCartItem);

// @route   DELETE /api/cart/:productId
// @desc    إزالة منتج من العربة
// @access  Private
router.delete('/:productId', protect, cartController.removeFromCart);

// @route   DELETE /api/cart
// @desc    مسح العربة بالكامل
// @access  Private
router.delete('/', protect, cartController.clearCart);

module.exports = router;

