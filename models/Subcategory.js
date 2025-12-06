const mongoose = require('mongoose');

const subcategorySchema = new mongoose.Schema({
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
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'التصنيف الرئيسي مطلوب']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Subcategory', subcategorySchema);

