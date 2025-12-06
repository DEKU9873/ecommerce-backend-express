const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');
const { validationResult } = require('express-validator');

// إنشاء تصنيف جديد
exports.createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { nameAr, nameEn } = req.body;

    const category = await Category.create({ nameAr, nameEn });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء التصنيف بنجاح',
      data: category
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

// الحصول على جميع التصنيفات
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    
    res.json({
      success: true,
      count: categories.length,
      data: categories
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

// الحصول على تصنيف واحد
exports.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف غير موجود'
      });
    }

    res.json({
      success: true,
      data: category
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

// تحديث تصنيف
exports.updateCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { nameAr, nameEn } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { nameAr, nameEn },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث التصنيف بنجاح',
      data: category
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

// حذف تصنيف
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف غير موجود'
      });
    }

    // حذف جميع التصنيفات الفرعية المرتبطة
    await Subcategory.deleteMany({ category: req.params.id });

    await category.deleteOne();

    res.json({
      success: true,
      message: 'تم حذف التصنيف بنجاح'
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

