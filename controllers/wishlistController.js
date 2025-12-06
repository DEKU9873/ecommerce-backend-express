const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// الحصول على المفضلة
exports.getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user.userId })
      .populate({
        path: 'products',
        select: 'nameAr nameEn price priceAfterDiscount mainImage stock rating',
        populate: {
          path: 'brand',
          select: 'nameAr nameEn'
        }
      });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.userId, products: [] });
    }

    res.json({
      success: true,
      count: wishlist.products.length,
      data: wishlist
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

// إضافة منتج للمفضلة
exports.addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'معرف المنتج مطلوب'
      });
    }

    // التحقق من وجود المنتج
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    // البحث عن المفضلة أو إنشاء واحدة جديدة
    let wishlist = await Wishlist.findOne({ user: req.user.userId });
    
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user.userId, products: [] });
    }

    // التحقق من أن المنتج غير موجود في المفضلة
    if (wishlist.products.includes(productId)) {
      return res.status(400).json({
        success: false,
        message: 'المنتج موجود بالفعل في المفضلة'
      });
    }

    wishlist.products.push(productId);
    await wishlist.save();
    
    await wishlist.populate({
      path: 'products',
      select: 'nameAr nameEn price priceAfterDiscount mainImage stock rating',
      populate: {
        path: 'brand',
        select: 'nameAr nameEn'
      }
    });

    res.json({
      success: true,
      message: 'تمت إضافة المنتج إلى المفضلة',
      count: wishlist.products.length,
      data: wishlist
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

// إزالة منتج من المفضلة
exports.removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user.userId });
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'المفضلة غير موجودة'
      });
    }

    // إزالة المنتج
    wishlist.products = wishlist.products.filter(
      id => id.toString() !== productId
    );

    await wishlist.save();
    
    await wishlist.populate({
      path: 'products',
      select: 'nameAr nameEn price priceAfterDiscount mainImage stock rating',
      populate: {
        path: 'brand',
        select: 'nameAr nameEn'
      }
    });

    res.json({
      success: true,
      message: 'تم إزالة المنتج من المفضلة',
      count: wishlist.products.length,
      data: wishlist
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

// مسح المفضلة
exports.clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user.userId });
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'المفضلة غير موجودة'
      });
    }

    wishlist.products = [];
    await wishlist.save();

    res.json({
      success: true,
      message: 'تم مسح المفضلة',
      count: 0,
      data: wishlist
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

// التحقق من وجود منتج في المفضلة
exports.checkProductInWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user.userId });
    
    if (!wishlist) {
      return res.json({
        success: true,
        inWishlist: false
      });
    }

    const inWishlist = wishlist.products.some(
      id => id.toString() === productId
    );

    res.json({
      success: true,
      inWishlist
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

