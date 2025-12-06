const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const brandController = require('../controllers/brandController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// التحقق من صحة بيانات البراند
const brandValidation = [
  body('nameAr')
    .trim()
    .notEmpty()
    .withMessage('الاسم بالعربي مطلوب'),
  body('nameEn')
    .trim()
    .notEmpty()
    .withMessage('الاسم بالإنجليزي مطلوب')
];

// @route   POST /api/brands
// @desc    إنشاء براند جديد
// @access  Private/Admin
router.post('/', protect, authorize('admin'), upload.single('image'), brandValidation, brandController.createBrand);

// @route   GET /api/brands
// @desc    الحصول على جميع البراندات
// @access  Public
router.get('/', brandController.getAllBrands);

// @route   GET /api/brands/:id
// @desc    الحصول على براند واحد
// @access  Public
router.get('/:id', brandController.getBrandById);

// @route   PUT /api/brands/:id
// @desc    تحديث براند
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), upload.single('image'), brandValidation, brandController.updateBrand);

// @route   DELETE /api/brands/:id
// @desc    حذف براند
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), brandController.deleteBrand);

module.exports = router;

