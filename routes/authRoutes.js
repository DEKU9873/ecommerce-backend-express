const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// التحقق من صحة بيانات التسجيل
const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('الاسم الكامل مطلوب')
    .isLength({ min: 3 })
    .withMessage('الاسم الكامل يجب أن يكون 3 أحرف على الأقل'),
  body('phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('رقم الهاتف مطلوب')
    .matches(/^[0-9]{10,15}$/)
    .withMessage('رقم الهاتف غير صحيح'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('البريد الإلكتروني مطلوب')
    .isEmail()
    .withMessage('البريد الإلكتروني غير صحيح'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('كلمة السر يجب أن تكون 6 أحرف على الأقل'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('تأكيد كلمة السر مطلوب')
];

// التحقق من صحة بيانات تسجيل الدخول
const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('البريد الإلكتروني مطلوب')
    .isEmail()
    .withMessage('البريد الإلكتروني غير صحيح'),
  body('password')
    .notEmpty()
    .withMessage('كلمة السر مطلوبة')
];

// @route   POST /api/auth/register
// @desc    تسجيل مستخدم جديد
// @access  Public
router.post('/register', registerValidation, authController.register);

// @route   POST /api/auth/login
// @desc    تسجيل الدخول
// @access  Public
router.post('/login', loginValidation, authController.login);

// @route   GET /api/auth/me
// @desc    الحصول على بيانات المستخدم الحالي
// @access  Private
router.get('/me', protect, authController.getMe);

module.exports = router;

