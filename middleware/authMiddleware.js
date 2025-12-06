const jwt = require('jsonwebtoken');
const User = require('../models/User');

// التحقق من Token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // التحقق من وجود Token في Header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول'
      });
    }

    try {
      // التحقق من صحة Token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // التحقق من وجود المستخدم
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'المستخدم غير موجود'
        });
      }

      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token غير صحيح أو منتهي الصلاحية'
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'خطأ في السيرفر'
    });
  }
};

// التحقق من صلاحيات Admin
exports.authorize = (...roles) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.userId);
      
      if (!roles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: 'ليس لديك صلاحية للوصول إلى هذا المورد'
        });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'خطأ في السيرفر'
      });
    }
  };
};

