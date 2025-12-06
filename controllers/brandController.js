const Brand = require('../models/Brand');
const { validationResult } = require('express-validator');

// إنشاء براند جديد
exports.createBrand = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { nameAr, nameEn } = req.body;
    
    // الحصول على مسار الصورة إذا تم رفعها
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const brand = await Brand.create({ nameAr, nameEn, image });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء البراند بنجاح',
      data: brand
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

// الحصول على جميع البراندات
exports.getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.find();
    
    res.json({
      success: true,
      count: brands.length,
      data: brands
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

// الحصول على براند واحد
exports.getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'البراند غير موجود'
      });
    }

    res.json({
      success: true,
      data: brand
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

// تحديث براند
exports.updateBrand = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { nameAr, nameEn } = req.body;
    
    // إعداد البيانات للتحديث
    const updateData = { nameAr, nameEn };
    
    // إضافة الصورة الجديدة إذا تم رفعها
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const brand = await Brand.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'البراند غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث البراند بنجاح',
      data: brand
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

// حذف براند
exports.deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'البراند غير موجود'
      });
    }

    await brand.deleteOne();

    res.json({
      success: true,
      message: 'تم حذف البراند بنجاح'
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

