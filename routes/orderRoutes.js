const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

// التحقق من صحة بيانات الطلب
const orderValidation = [
  body('orderItems')
    .isArray({ min: 1 })
    .withMessage('يجب أن يحتوي الطلب على منتج واحد على الأقل'),
  body('shippingAddress.fullName')
    .trim()
    .notEmpty()
    .withMessage('الاسم الكامل مطلوب'),
  body('shippingAddress.phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('رقم الهاتف مطلوب'),
  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('المدينة مطلوبة'),
  body('shippingAddress.address')
    .trim()
    .notEmpty()
    .withMessage('العنوان مطلوب'),
  body('paymentMethod')
    .notEmpty()
    .withMessage('طريقة الدفع مطلوبة')
];

// @route   POST /api/orders
// @desc    إنشاء طلب جديد
// @access  Private
router.post('/', protect, orderValidation, orderController.createOrder);

// @route   GET /api/orders/myorders
// @desc    الحصول على طلبات المستخدم
// @access  Private
router.get('/myorders', protect, orderController.getMyOrders);

// @route   GET /api/orders
// @desc    الحصول على جميع الطلبات
// @access  Private/Admin
router.get('/', protect, authorize('admin'), orderController.getAllOrders);

// @route   GET /api/orders/:id
// @desc    الحصول على طلب واحد
// @access  Private
router.get('/:id', protect, orderController.getOrderById);

// @route   PUT /api/orders/:id/status
// @desc    تحديث حالة الطلب
// @access  Private/Admin
router.put('/:id/status', protect, authorize('admin'), orderController.updateOrderStatus);

// @route   PUT /api/orders/:id/pay
// @desc    تحديث حالة الدفع
// @access  Private/Admin
router.put('/:id/pay', protect, authorize('admin'), orderController.updateOrderToPaid);

// @route   PUT /api/orders/:id/cancel
// @desc    إلغاء الطلب
// @access  Private
router.put('/:id/cancel', protect, orderController.cancelOrder);

module.exports = router;

