const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const addressController = require('../controllers/addressController');
const { protect } = require('../middleware/authMiddleware');

// التحقق من صحة بيانات العنوان
const addressValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('الاسم الكامل مطلوب'),
  body('phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('رقم الهاتف مطلوب'),
  body('city')
    .trim()
    .notEmpty()
    .withMessage('المدينة مطلوبة'),
  body('address')
    .trim()
    .notEmpty()
    .withMessage('العنوان مطلوب')
];

// جميع routes العناوين محمية (تحتاج تسجيل دخول)

// @route   POST /api/addresses
// @desc    إضافة عنوان جديد
// @access  Private
router.post('/', protect, addressValidation, addressController.createAddress);

// @route   GET /api/addresses
// @desc    الحصول على جميع عناوين المستخدم
// @access  Private
router.get('/', protect, addressController.getMyAddresses);

// @route   GET /api/addresses/default
// @desc    الحصول على العنوان الافتراضي
// @access  Private
router.get('/default', protect, addressController.getDefaultAddress);

// @route   GET /api/addresses/:id
// @desc    الحصول على عنوان واحد
// @access  Private
router.get('/:id', protect, addressController.getAddressById);

// @route   PUT /api/addresses/:id
// @desc    تحديث عنوان
// @access  Private
router.put('/:id', protect, addressValidation, addressController.updateAddress);

// @route   PUT /api/addresses/:id/default
// @desc    تعيين عنوان كافتراضي
// @access  Private
router.put('/:id/default', protect, addressController.setDefaultAddress);

// @route   DELETE /api/addresses/:id
// @desc    حذف عنوان
// @access  Private
router.delete('/:id', protect, addressController.deleteAddress);

module.exports = router;

