const Address = require('../models/Address');
const { validationResult } = require('express-validator');

// إضافة عنوان جديد
exports.createAddress = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { fullName, phoneNumber, city, address, postalCode, isDefault } = req.body;

    // إذا لم يكن هناك عناوين، جعل هذا العنوان افتراضياً
    const addressCount = await Address.countDocuments({ user: req.user.userId });
    const shouldBeDefault = addressCount === 0 ? true : isDefault;

    const newAddress = await Address.create({
      user: req.user.userId,
      fullName,
      phoneNumber,
      city,
      address,
      postalCode,
      isDefault: shouldBeDefault
    });

    res.status(201).json({
      success: true,
      message: 'تم إضافة العنوان بنجاح',
      data: newAddress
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

// الحصول على جميع عناوين المستخدم
exports.getMyAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user.userId }).sort({ isDefault: -1, createdAt: -1 });

    res.json({
      success: true,
      count: addresses.length,
      data: addresses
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

// الحصول على عنوان واحد
exports.getAddressById = async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    // التحقق من أن العنوان يخص المستخدم الحالي
    if (address.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بالوصول لهذا العنوان'
      });
    }

    res.json({
      success: true,
      data: address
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

// الحصول على العنوان الافتراضي
exports.getDefaultAddress = async (req, res) => {
  try {
    const address = await Address.findOne({ user: req.user.userId, isDefault: true });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'لا يوجد عنوان افتراضي'
      });
    }

    res.json({
      success: true,
      data: address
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

// تحديث عنوان
exports.updateAddress = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const address = await Address.findById(req.params.id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    // التحقق من أن العنوان يخص المستخدم الحالي
    if (address.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بتعديل هذا العنوان'
      });
    }

    const { fullName, phoneNumber, city, address: addressText, postalCode, isDefault } = req.body;

    address.fullName = fullName || address.fullName;
    address.phoneNumber = phoneNumber || address.phoneNumber;
    address.city = city || address.city;
    address.address = addressText || address.address;
    address.postalCode = postalCode !== undefined ? postalCode : address.postalCode;
    address.isDefault = isDefault !== undefined ? isDefault : address.isDefault;

    await address.save();

    res.json({
      success: true,
      message: 'تم تحديث العنوان بنجاح',
      data: address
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

// تعيين عنوان كافتراضي
exports.setDefaultAddress = async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    // التحقق من أن العنوان يخص المستخدم الحالي
    if (address.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بتعديل هذا العنوان'
      });
    }

    address.isDefault = true;
    await address.save();

    res.json({
      success: true,
      message: 'تم تعيين العنوان كافتراضي',
      data: address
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

// حذف عنوان
exports.deleteAddress = async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    // التحقق من أن العنوان يخص المستخدم الحالي
    if (address.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بحذف هذا العنوان'
      });
    }

    const wasDefault = address.isDefault;
    await address.deleteOne();

    // إذا كان العنوان المحذوف هو الافتراضي، جعل أول عنوان متبقي افتراضياً
    if (wasDefault) {
      const firstAddress = await Address.findOne({ user: req.user.userId });
      if (firstAddress) {
        firstAddress.isDefault = true;
        await firstAddress.save();
      }
    }

    res.json({
      success: true,
      message: 'تم حذف العنوان بنجاح'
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

