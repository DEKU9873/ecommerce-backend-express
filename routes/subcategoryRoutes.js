const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const subcategoryController = require('../controllers/subcategoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

// التحقق من صحة بيانات التصنيف الفرعي
const subcategoryValidation = [
  body('nameAr')
    .trim()
    .notEmpty()
    .withMessage('الاسم بالعربي مطلوب'),
  body('nameEn')
    .trim()
    .notEmpty()
    .withMessage('الاسم بالإنجليزي مطلوب'),
  body('category')
    .notEmpty()
    .withMessage('التصنيف الرئيسي مطلوب')
    .isMongoId()
    .withMessage('معرف التصنيف غير صحيح')
];

// @route   POST /api/subcategories
// @desc    إنشاء تصنيف فرعي جديد
// @access  Private/Admin
router.post('/', protect, authorize('admin'), subcategoryValidation, subcategoryController.createSubcategory);

// @route   GET /api/subcategories
// @desc    الحصول على جميع التصنيفات الفرعية
// @access  Public
router.get('/', subcategoryController.getAllSubcategories);

// @route   GET /api/subcategories/:id
// @desc    الحصول على تصنيف فرعي واحد
// @access  Public
router.get('/:id', subcategoryController.getSubcategoryById);

// @route   GET /api/subcategories/category/:categoryId
// @desc    الحصول على التصنيفات الفرعية حسب التصنيف الرئيسي
// @access  Public
router.get('/category/:categoryId', subcategoryController.getSubcategoriesByCategory);

// @route   PUT /api/subcategories/:id
// @desc    تحديث تصنيف فرعي
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), subcategoryValidation, subcategoryController.updateSubcategory);

// @route   DELETE /api/subcategories/:id
// @desc    حذف تصنيف فرعي
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), subcategoryController.deleteSubcategory);

module.exports = router;

