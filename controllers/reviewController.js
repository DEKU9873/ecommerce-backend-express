const Review = require('../models/Review');
const Product = require('../models/Product');
const { validationResult } = require('express-validator');

// إنشاء مراجعة جديدة
exports.createReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { productId, rating, comment } = req.body;

    // التحقق من وجود المنتج
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    // التحقق من عدم وجود مراجعة سابقة من نفس المستخدم
    const existingReview = await Review.findOne({
      user: req.user.userId,
      product: productId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'لقد قمت بمراجعة هذا المنتج مسبقاً'
      });
    }

    const review = await Review.create({
      user: req.user.userId,
      product: productId,
      rating,
      comment
    });

    await review.populate('user', 'fullName');

    res.status(201).json({
      success: true,
      message: 'تم إضافة المراجعة بنجاح',
      data: review
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر',
      error: error.message
    });
  }
};

// الحصول على مراجعات منتج معين
exports.getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ product: productId })
      .populate('user', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ product: productId });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        count: reviews.length,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر',
      error: error.message
    });
  }
};

// الحصول على مراجعة واحدة
exports.getReviewById = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('user', 'fullName')
      .populate('product', 'nameAr nameEn');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'المراجعة غير موجودة'
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر',
      error: error.message
    });
  }
};

// تحديث مراجعة
exports.updateReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'المراجعة غير موجودة'
      });
    }

    // التحقق من أن المراجعة تخص المستخدم الحالي
    if (review.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بتعديل هذه المراجعة'
      });
    }

    const { rating, comment } = req.body;

    review.rating = rating || review.rating;
    review.comment = comment || review.comment;

    await review.save();
    await review.populate('user', 'fullName');

    res.json({
      success: true,
      message: 'تم تحديث المراجعة بنجاح',
      data: review
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر',
      error: error.message
    });
  }
};

// حذف مراجعة
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'المراجعة غير موجودة'
      });
    }

    // التحقق من أن المراجعة تخص المستخدم الحالي أو أنه admin
    const User = require('../models/User');
    const user = await User.findById(req.user.userId);
    
    if (review.user.toString() !== req.user.userId && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بحذف هذه المراجعة'
      });
    }

    const productId = review.product;
    await review.deleteOne();

    // تحديث تقييم المنتج
    await Review.calcAverageRating(productId);

    res.json({
      success: true,
      message: 'تم حذف المراجعة بنجاح'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر',
      error: error.message
    });
  }
};

// الحصول على مراجعات المستخدم
exports.getMyReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ user: req.user.userId })
      .populate('product', 'nameAr nameEn mainImage price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ user: req.user.userId });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        count: reviews.length,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر',
      error: error.message
    });
  }
};

// التحقق من وجود مراجعة للمستخدم على منتج معين
exports.checkUserReview = async (req, res) => {
  try {
    const { productId } = req.params;

    const review = await Review.findOne({
      user: req.user.userId,
      product: productId
    });

    res.json({
      success: true,
      hasReviewed: !!review,
      review: review || null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر',
      error: error.message
    });
  }
};

