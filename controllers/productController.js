const Product = require('../models/Product');
const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');
const Brand = require('../models/Brand');
const { validationResult } = require('express-validator');

// إنشاء منتج جديد
exports.createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      nameAr,
      nameEn,
      descriptionAr,
      descriptionEn,
      price,
      priceAfterDiscount,
      stock,
      category,
      subcategory,
      brand,
      isFeatured
    } = req.body;

    // التحقق من وجود التصنيف
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف غير موجود'
      });
    }

    // التحقق من وجود التصنيف الفرعي
    const subcategoryExists = await Subcategory.findById(subcategory);
    if (!subcategoryExists) {
      return res.status(404).json({
        success: false,
        message: 'التصنيف الفرعي غير موجود'
      });
    }

    // التحقق من وجود البراند
    const brandExists = await Brand.findById(brand);
    if (!brandExists) {
      return res.status(404).json({
        success: false,
        message: 'البراند غير موجود'
      });
    }

    // معالجة الصور
    let images = [];
    let mainImage = '';

    if (req.files && req.files.length > 0) {
      images = req.files.map(file => `/uploads/${file.filename}`);
      mainImage = images[0]; // أول صورة تكون الصورة الرئيسية
    }

    const product = await Product.create({
      nameAr,
      nameEn,
      descriptionAr,
      descriptionEn,
      price,
      priceAfterDiscount,
      stock,
      category,
      subcategory,
      brand,
      images,
      mainImage,
      isFeatured
    });

    // تحميل بيانات العلاقات
    await product.populate(['category', 'subcategory', 'brand']);

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المنتج بنجاح',
      data: product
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

// الحصول على جميع المنتجات
exports.getAllProducts = async (req, res) => {
  try {
    // فلترة
    const filter = {};
    
    // البحث النصي - استخدام regex للبحث الجزئي
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i'); // i للبحث بدون حساسية لحالة الأحرف
      filter.$or = [
        { nameAr: searchRegex },
        { nameEn: searchRegex }
      ];
    }
    
    if (req.query.category) {
      filter.category = req.query.category;
    }
    
    if (req.query.subcategory) {
      filter.subcategory = req.query.subcategory;
    }
    
    if (req.query.brand) {
      filter.brand = req.query.brand;
    }
    
    if (req.query.isFeatured) {
      filter.isFeatured = req.query.isFeatured === 'true';
    }

    // الترتيب
    let sortOption = {};
    if (req.query.sort) {
      const sortField = req.query.sort;
      sortOption[sortField] = req.query.order === 'desc' ? -1 : 1;
    } else {
      sortOption = { createdAt: -1 }; // الأحدث أولاً
    }

    // التصفح (Pagination)
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const products = await Product.find(filter)
      .populate('category', 'nameAr nameEn')
      .populate('subcategory', 'nameAr nameEn')
      .populate('brand', 'nameAr nameEn image')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(filter);

    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        count: products.length,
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

// الحصول على منتج واحد
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'nameAr nameEn')
      .populate('subcategory', 'nameAr nameEn')
      .populate('brand', 'nameAr nameEn image');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    res.json({
      success: true,
      data: product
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

// تحديث منتج
exports.updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      nameAr,
      nameEn,
      descriptionAr,
      descriptionEn,
      price,
      priceAfterDiscount,
      stock,
      category,
      subcategory,
      brand,
      isFeatured
    } = req.body;

    // التحقق من وجود التصنيف إذا تم تحديثه
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: 'التصنيف غير موجود'
        });
      }
    }

    // التحقق من وجود التصنيف الفرعي إذا تم تحديثه
    if (subcategory) {
      const subcategoryExists = await Subcategory.findById(subcategory);
      if (!subcategoryExists) {
        return res.status(404).json({
          success: false,
          message: 'التصنيف الفرعي غير موجود'
        });
      }
    }

    // التحقق من وجود البراند إذا تم تحديثه
    if (brand) {
      const brandExists = await Brand.findById(brand);
      if (!brandExists) {
        return res.status(404).json({
          success: false,
          message: 'البراند غير موجود'
        });
      }
    }

    const updateData = {
      nameAr,
      nameEn,
      descriptionAr,
      descriptionEn,
      price,
      priceAfterDiscount,
      stock,
      category,
      subcategory,
      brand,
      isFeatured
    };

    // معالجة الصور الجديدة
    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map(file => `/uploads/${file.filename}`);
      updateData.mainImage = updateData.images[0];
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate(['category', 'subcategory', 'brand']);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث المنتج بنجاح',
      data: product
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

// حذف منتج
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    await product.deleteOne();

    res.json({
      success: true,
      message: 'تم حذف المنتج بنجاح'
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

