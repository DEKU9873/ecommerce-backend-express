const Cart = require('../models/Cart');
const Product = require('../models/Product');

// الحصول على عربة التسوق الخاصة بالمستخدم
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.userId })
      .populate({
        path: 'items.product',
        select: 'nameAr nameEn price priceAfterDiscount mainImage stock',
        populate: {
          path: 'brand',
          select: 'nameAr nameEn'
        }
      });

    if (!cart) {
      cart = await Cart.create({ user: req.user.userId, items: [] });
    }

    res.json({
      success: true,
      data: cart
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

// إضافة منتج إلى العربة
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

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

    // التحقق من المخزون
    const requestedQuantity = quantity || 1;
    if (product.stock < requestedQuantity) {
      return res.status(400).json({
        success: false,
        message: 'الكمية المطلوبة غير متوفرة في المخزون'
      });
    }

    // البحث عن العربة أو إنشاء واحدة جديدة
    let cart = await Cart.findOne({ user: req.user.userId });
    
    if (!cart) {
      cart = new Cart({ user: req.user.userId, items: [] });
    }

    // التحقق من وجود المنتج في العربة
    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    const price = product.priceAfterDiscount || product.price;

    if (existingItemIndex > -1) {
      // تحديث الكمية إذا كان المنتج موجوداً
      const newQuantity = cart.items[existingItemIndex].quantity + requestedQuantity;
      
      if (product.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          message: 'الكمية الإجمالية تتجاوز المخزون المتاح'
        });
      }
      
      cart.items[existingItemIndex].quantity = newQuantity;
      cart.items[existingItemIndex].price = price;
    } else {
      // إضافة منتج جديد
      cart.items.push({
        product: productId,
        quantity: requestedQuantity,
        price
      });
    }

    await cart.save();
    
    await cart.populate({
      path: 'items.product',
      select: 'nameAr nameEn price priceAfterDiscount mainImage stock',
      populate: {
        path: 'brand',
        select: 'nameAr nameEn'
      }
    });

    res.json({
      success: true,
      message: 'تمت إضافة المنتج إلى العربة',
      data: cart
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

// تحديث كمية منتج في العربة
exports.updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'معرف المنتج والكمية مطلوبان'
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'الكمية يجب أن تكون على الأقل 1'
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

    // التحقق من المخزون
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'الكمية المطلوبة غير متوفرة في المخزون'
      });
    }

    const cart = await Cart.findOne({ user: req.user.userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'العربة غير موجودة'
      });
    }

    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود في العربة'
      });
    }

    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].price = product.priceAfterDiscount || product.price;

    await cart.save();
    
    await cart.populate({
      path: 'items.product',
      select: 'nameAr nameEn price priceAfterDiscount mainImage stock',
      populate: {
        path: 'brand',
        select: 'nameAr nameEn'
      }
    });

    res.json({
      success: true,
      message: 'تم تحديث الكمية',
      data: cart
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

// إزالة منتج من العربة
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user.userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'العربة غير موجودة'
      });
    }

    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );

    await cart.save();
    
    await cart.populate({
      path: 'items.product',
      select: 'nameAr nameEn price priceAfterDiscount mainImage stock',
      populate: {
        path: 'brand',
        select: 'nameAr nameEn'
      }
    });

    res.json({
      success: true,
      message: 'تم إزالة المنتج من العربة',
      data: cart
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

// مسح العربة
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'العربة غير موجودة'
      });
    }

    cart.items = [];
    cart.totalPrice = 0;
    
    await cart.save();

    res.json({
      success: true,
      message: 'تم مسح العربة',
      data: cart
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

