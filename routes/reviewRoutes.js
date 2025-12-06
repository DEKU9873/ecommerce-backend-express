const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const reviewController = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

// التحقق من صحة بيانات المراجعة
const reviewValidation = [
  body('productId')
    .notEmpty()
    .withMessage('معرف المنتج مطلوب')
    .isMongoId()
    .withMessage('معرف المنتج غير صحيح'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('التقييم يجب أن يكون بين 1 و 5'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('التعليق مطلوب')
    .isLength({ min: 10 })
    .withMessage('التعليق يجب أن يكون 10 أحرف على الأقل')
];

// التحقق من صحة التحديث
const updateReviewValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('التقييم يجب أن يكون بين 1 و 5'),
  body('comment')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('التعليق لا يمكن أن يكون فارغاً')
    .isLength({ min: 10 })
    .withMessage('التعليق يجب أن يكون 10 أحرف على الأقل')
];

// @route   POST /api/reviews
// @desc    إنشاء مراجعة جديدة
// @access  Private
router.post('/', protect, reviewValidation, reviewController.createReview);

// @route   GET /api/reviews/myreviews
// @desc    الحصول على مراجعات المستخدم
// @access  Private
router.get('/myreviews', protect, reviewController.getMyReviews);

// @route   GET /api/reviews/product/:productId
// @desc    الحصول على مراجعات منتج معين
// @access  Public
router.get('/product/:productId', reviewController.getProductReviews);

// @route   GET /api/reviews/check/:productId
// @desc    التحقق من وجود مراجعة للمستخدم على منتج
// @access  Private
router.get('/check/:productId', protect, reviewController.checkUserReview);

// @route   GET /api/reviews/:id
// @desc    الحصول على مراجعة واحدة
// @access  Public
router.get('/:id', reviewController.getReviewById);

// @route   PUT /api/reviews/:id
// @desc    تحديث مراجعة
// @access  Private
router.put('/:id', protect, updateReviewValidation, reviewController.updateReview);

// @route   DELETE /api/reviews/:id
// @desc    حذف مراجعة
// @access  Private (User/Admin)
router.delete('/:id', protect, reviewController.deleteReview);

module.exports = router;

