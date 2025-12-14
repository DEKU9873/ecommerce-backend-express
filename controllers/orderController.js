const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { validationResult } = require('express-validator');

// إنشاء طلب جديد
// إنشاء طلب جديد
exports.createOrder = async (req, res) => {
  try {
    const { addressId, paymentMethod, cartId, totalPrice, shippingPrice } = req.body;

    // 1. التحقق من وجود cartId و addressId
    if (!cartId) {
      return res.status(400).json({
        success: false,
        message: 'cartId مطلوب'
      });
    }

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: 'addressId مطلوب'
      });
    }

    // التحقق من وجود totalPrice و shippingPrice
    if (totalPrice === undefined || totalPrice === null) {
      return res.status(400).json({
        success: false,
        message: 'totalPrice مطلوب'
      });
    }

    if (shippingPrice === undefined || shippingPrice === null) {
      return res.status(400).json({
        success: false,
        message: 'shippingPrice مطلوب'
      });
    }

    // 2. التحقق من السلة
    const cart = await Cart.findOne({ _id: cartId, user: req.user.userId }).populate('items.product');
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'السلة غير موجودة أو لا تخص هذا المستخدم'
      });
    }

    if (cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'السلة فارغة'
      });
    }

    // 3. التحقق من المخزون وبناء قائمة المنتجات
    let orderItems = [];

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `منتج في السلة لم يعد متوفراً`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `الكمية المطلوبة من ${product.nameAr} غير متوفرة. المتوفر: ${product.stock}`
        });
      }

      // إضافة المنتج للقائمة
      orderItems.push({
        product: product._id,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        quantity: item.quantity,
        price: product.price,
        image: product.image
      });
    }

    // 4. التحقق من العنوان
    const Address = require('../models/Address');
    const address = await Address.findById(addressId);
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    // التأكد من أن العنوان يخص المستخدم
    if (address.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك استخدام هذا العنوان'
      });
    }

    const finalShippingAddress = {
      fullName: address.fullName,
      phoneNumber: address.phoneNumber,
      city: address.city,
      address: address.address,
      postalCode: address.postalCode
    };

    // 5. إنشاء الطلب
    const order = await Order.create({
      user: req.user.userId,
      orderItems,
      shippingAddress: finalShippingAddress,
      paymentMethod: paymentMethod || 'cash',
      itemsPrice: 0,
      taxPrice: 0,
      shippingPrice,
      totalPrice
    });

    // 6. تحديث المخزون
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    // 7. مسح السلة
    await Cart.findOneAndUpdate(
      { user: req.user.userId },
      { items: [], totalPrice: 0 }
    );

    res.status(201).json({
      success: true,
      message: 'تم إنشاء الطلب بنجاح',
      data: order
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

// الحصول على طلب واحد
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'fullName email phoneNumber');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    // التحقق من أن الطلب يخص المستخدم الحالي أو أنه admin
    const user = await require('../models/User').findById(req.user.userId);
    if (order.user._id.toString() !== req.user.userId && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بالوصول لهذا الطلب'
      });
    }

    res.json({
      success: true,
      data: order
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

// الحصول على طلبات المستخدم
exports.getMyOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // بناء الفلتر
    const filter = { user: req.user.userId };

    // فلتر حسب الحالة
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // فلتر حسب حالة الدفع
    if (req.query.isPaid !== undefined) {
      filter.isPaid = req.query.isPaid === 'true';
    }

    // فلتر حسب حالة التوصيل
    if (req.query.isDelivered !== undefined) {
      filter.isDelivered = req.query.isDelivered === 'true';
    }

    // البحث في رقم الطلب أو اسم المنتج
    if (req.query.search) {
      filter.$or = [
        { _id: req.query.search.match(/^[0-9a-fA-F]{24}$/) ? req.query.search : null },
        { 'orderItems.nameAr': { $regex: req.query.search, $options: 'i' } },
        { 'orderItems.nameEn': { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: orders,
      pagination: {
        total,
        count: orders.length,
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

// الحصول على جميع الطلبات (Admin فقط)
exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // بناء الفلتر
    const filter = {};

    // فلتر حسب الحالة
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // فلتر حسب حالة الدفع
    if (req.query.isPaid !== undefined) {
      filter.isPaid = req.query.isPaid === 'true';
    }

    // فلتر حسب حالة التوصيل
    if (req.query.isDelivered !== undefined) {
      filter.isDelivered = req.query.isDelivered === 'true';
    }

    // البحث في رقم الطلب، اسم المستخدم، أو اسم المنتج
    if (req.query.search) {
      const User = require('../models/User');
      const searchRegex = { $regex: req.query.search, $options: 'i' };

      // البحث عن المستخدمين المطابقين
      const users = await User.find({
        $or: [
          { fullName: searchRegex },
          { email: searchRegex },
          { phoneNumber: searchRegex }
        ]
      }).select('_id');

      const userIds = users.map(u => u._id);

      filter.$or = [
        { _id: req.query.search.match(/^[0-9a-fA-F]{24}$/) ? req.query.search : null },
        { user: { $in: userIds } },
        { 'orderItems.nameAr': searchRegex },
        { 'orderItems.nameEn': searchRegex }
      ];
    }

    const orders = await Order.find(filter)
      .populate('user', 'fullName email phoneNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: orders,
      pagination: {
        total,
        count: orders.length,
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

// تحديث حالة الطلب (Admin فقط)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'حالة الطلب مطلوبة'
      });
    }

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'حالة الطلب غير صحيحة'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    order.status = status;

    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    await order.save();

    res.json({
      success: true,
      message: 'تم تحديث حالة الطلب',
      data: order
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

// تحديث حالة الدفع (Admin فقط)
exports.updateOrderToPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
      id: req.body.id,
      status: req.body.status,
      update_time: req.body.update_time,
      email_address: req.body.email_address
    };

    await order.save();

    res.json({
      success: true,
      message: 'تم تحديث حالة الدفع',
      data: order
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

// إلغاء الطلب
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    // التحقق من أن الطلب يخص المستخدم الحالي
    if (order.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بإلغاء هذا الطلب'
      });
    }

    // لا يمكن إلغاء الطلب إذا تم شحنه أو تسليمه
    if (order.status === 'shipped' || order.status === 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن إلغاء الطلب بعد شحنه'
      });
    }

    // إرجاع المنتجات للمخزون
    for (let item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    order.status = 'cancelled';
    await order.save();

    res.json({
      success: true,
      message: 'تم إلغاء الطلب',
      data: order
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

