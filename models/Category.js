const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  nameAr: {
    type: String,
    required: [true, 'الاسم بالعربي مطلوب'],
    trim: true
  },
  nameEn: {
    type: String,
    required: [true, 'الاسم بالإنجليزي مطلوب'],
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Category', categorySchema);

