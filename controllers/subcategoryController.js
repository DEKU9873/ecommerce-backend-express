const Subcategory = require('../models/Subcategory');
const Category = require('../models/Category');
const { validationResult } = require('express-validator');

// إنشاء تصنيف فرعي جديد
exports.createSubcategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { nameAr, nameEn, category } = req.body;

    // التحقق من وجود التصنيف الرئيسي
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف الرئيسي غير موجود'
      });
    }

    const subcategory = await Subcategory.create({ nameAr, nameEn, category });

    // تحميل بيانات التصنيف الرئيسي
    await subcategory.populate('category');

    res.status(201).json({
      success: true,
      message: 'تم إنشاء التصنيف الفرعي بنجاح',
      data: subcategory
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

// الحصول على جميع التصنيفات الفرعية
exports.getAllSubcategories = async (req, res) => {
  try {
    const subcategories = await Subcategory.find().populate('category');
    
    res.json({
      success: true,
      count: subcategories.length,
      data: subcategories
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

// الحصول على تصنيف فرعي واحد
exports.getSubcategoryById = async (req, res) => {
  try {
    const subcategory = await Subcategory.findById(req.params.id).populate('category');

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف الفرعي غير موجود'
      });
    }

    res.json({
      success: true,
      data: subcategory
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

// الحصول على التصنيفات الفرعية حسب التصنيف الرئيسي
exports.getSubcategoriesByCategory = async (req, res) => {
  try {
    const subcategories = await Subcategory.find({ category: req.params.categoryId }).populate('category');
    
    res.json({
      success: true,
      count: subcategories.length,
      data: subcategories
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

// تحديث تصنيف فرعي
exports.updateSubcategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { nameAr, nameEn, category } = req.body;

    // التحقق من وجود التصنيف الرئيسي إذا تم تحديثه
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: 'التصنيف الرئيسي غير موجود'
        });
      }
    }

    const subcategory = await Subcategory.findByIdAndUpdate(
      req.params.id,
      { nameAr, nameEn, category },
      { new: true, runValidators: true }
    ).populate('category');

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف الفرعي غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث التصنيف الفرعي بنجاح',
      data: subcategory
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

// حذف تصنيف فرعي
exports.deleteSubcategory = async (req, res) => {
  try {
    const subcategory = await Subcategory.findById(req.params.id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف الفرعي غير موجود'
      });
    }

    await subcategory.deleteOne();

    res.json({
      success: true,
      message: 'تم حذف التصنيف الفرعي بنجاح'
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

