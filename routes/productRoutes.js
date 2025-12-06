const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// التحقق من صحة بيانات المنتج
const productValidation = [
  body('nameAr')
    .trim()
    .notEmpty()
    .withMessage('اسم المنتج بالعربي مطلوب'),
  body('nameEn')
    .trim()
    .notEmpty()
    .withMessage('اسم المنتج بالإنجليزي مطلوب'),
  body('descriptionAr')
    .trim()
    .notEmpty()
    .withMessage('وصف المنتج بالعربي مطلوب'),
  body('descriptionEn')
    .trim()
    .notEmpty()
    .withMessage('وصف المنتج بالإنجليزي مطلوب'),
  body('price')
    .isNumeric()
    .withMessage('السعر يجب أن يكون رقماً')
    .isFloat({ min: 0 })
    .withMessage('السعر لا يمكن أن يكون سالباً'),
  body('stock')
    .isNumeric()
    .withMessage('الكمية يجب أن تكون رقماً')
    .isInt({ min: 0 })
    .withMessage('الكمية لا يمكن أن تكون سالبة'),
  body('category')
    .notEmpty()
    .withMessage('التصنيف مطلوب')
    .isMongoId()
    .withMessage('معرف التصنيف غير صحيح'),
  body('subcategory')
    .notEmpty()
    .withMessage('التصنيف الفرعي مطلوب')
    .isMongoId()
    .withMessage('معرف التصنيف الفرعي غير صحيح'),
  body('brand')
    .notEmpty()
    .withMessage('البراند مطلوب')
    .isMongoId()
    .withMessage('معرف البراند غير صحيح')
];

// @route   POST /api/products
// @desc    إنشاء منتج جديد
// @access  Private/Admin
router.post('/', protect, authorize('admin'), upload.array('images', 5), productValidation, productController.createProduct);

// @route   GET /api/products
// @desc    الحصول على جميع المنتجات
// @access  Public
router.get('/', productController.getAllProducts);

// @route   GET /api/products/:id
// @desc    الحصول على منتج واحد
// @access  Public
router.get('/:id', productController.getProductById);

// @route   PUT /api/products/:id
// @desc    تحديث منتج
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), upload.array('images', 5), productValidation, productController.updateProduct);

// @route   DELETE /api/products/:id
// @desc    حذف منتج
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), productController.deleteProduct);

module.exports = router;

