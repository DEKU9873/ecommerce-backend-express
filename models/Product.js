const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  nameAr: {
    type: String,
    required: [true, 'اسم المنتج بالعربي مطلوب'],
    trim: true
  },
  nameEn: {
    type: String,
    required: [true, 'اسم المنتج بالإنجليزي مطلوب'],
    trim: true
  },
  descriptionAr: {
    type: String,
    required: [true, 'وصف المنتج بالعربي مطلوب']
  },
  descriptionEn: {
    type: String,
    required: [true, 'وصف المنتج بالإنجليزي مطلوب']
  },
  price: {
    type: Number,
    required: [true, 'السعر مطلوب'],
    min: [0, 'السعر لا يمكن أن يكون سالباً']
  },
  priceAfterDiscount: {
    type: Number,
    min: [0, 'السعر لا يمكن أن يكون سالباً']
  },
  stock: {
    type: Number,
    required: [true, 'الكمية في المخزون مطلوبة'],
    min: [0, 'الكمية لا يمكن أن تكون سالبة'],
    default: 0
  },
  images: [{
    type: String
  }],
  mainImage: {
    type: String,
    default: ''
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'التصنيف مطلوب']
  },
  subcategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subcategory',
    required: [true, 'التصنيف الفرعي مطلوب']
  },
  brand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: [true, 'البراند مطلوب']
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'التقييم لا يمكن أن يكون أقل من 0'],
    max: [5, 'التقييم لا يمكن أن يكون أكثر من 5']
  },
  numReviews: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);

