const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema({
  nameAr: {
    type: String,
    required: [true, 'الاسم بالعربي مطلوب'],
    trim: true
  },
  nameEn: {
    type: String,
    required: [true, 'الاسم بالإنجليزي مطلوب'],
    trim: true
  },
  image: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Brand', brandSchema);

