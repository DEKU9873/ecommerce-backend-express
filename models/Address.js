const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fullName: {
    type: String,
    required: [true, 'الاسم الكامل مطلوب'],
    trim: true
  },
  phoneNumber: {
    type: String,
    required: [true, 'رقم الهاتف مطلوب'],
    trim: true
  },
  city: {
    type: String,
    required: [true, 'المدينة مطلوبة'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'العنوان مطلوب'],
    trim: true
  },
  postalCode: {
    type: String,
    trim: true
  },
  isDefault: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// التأكد من وجود عنوان افتراضي واحد فقط لكل مستخدم
addressSchema.pre('save', async function(next) {
  if (this.isDefault) {
    await this.constructor.updateMany(
      { user: this.user, _id: { $ne: this._id } },
      { isDefault: false }
    );
  }
  next();
});

module.exports = mongoose.model('Address', addressSchema);

