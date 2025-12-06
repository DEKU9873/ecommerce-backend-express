const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

// التحقق من صحة بيانات التصنيف
const categoryValidation = [
  body('nameAr')
    .trim()
    .notEmpty()
    .withMessage('الاسم بالعربي مطلوب'),
  body('nameEn')
    .trim()
    .notEmpty()
    .withMessage('الاسم بالإنجليزي مطلوب')
];

// @route   POST /api/categories
// @desc    إنشاء تصنيف جديد
// @access  Private/Admin
router.post('/', protect, authorize('admin'), categoryValidation, categoryController.createCategory);

// @route   GET /api/categories
// @desc    الحصول على جميع التصنيفات
// @access  Public
router.get('/', categoryController.getAllCategories);

// @route   GET /api/categories/:id
// @desc    الحصول على تصنيف واحد
// @access  Public
router.get('/:id', categoryController.getCategoryById);

// @route   PUT /api/categories/:id
// @desc    تحديث تصنيف
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), categoryValidation, categoryController.updateCategory);

// @route   DELETE /api/categories/:id
// @desc    حذف تصنيف
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), categoryController.deleteCategory);

module.exports = router;

