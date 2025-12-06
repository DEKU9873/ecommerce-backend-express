const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'التقييم مطلوب'],
    min: [1, 'التقييم يجب أن يكون بين 1 و 5'],
    max: [5, 'التقييم يجب أن يكون بين 1 و 5']
  },
  comment: {
    type: String,
    required: [true, 'التعليق مطلوب'],
    trim: true
  }
}, {
  timestamps: true
});

// منع المستخدم من كتابة أكثر من مراجعة واحدة لنفس المنتج
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

// تحديث تقييم المنتج بعد حفظ المراجعة
reviewSchema.post('save', async function() {
  await this.constructor.calcAverageRating(this.product);
});

// تحديث تقييم المنتج بعد حذف المراجعة
reviewSchema.post('remove', async function() {
  await this.constructor.calcAverageRating(this.product);
});

// حساب متوسط التقييم
reviewSchema.statics.calcAverageRating = async function(productId) {
  const stats = await this.aggregate([
    {
      $match: { product: productId }
    },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 }
      }
    }
  ]);

  const Product = mongoose.model('Product');
  
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10, // تقريب لرقم عشري واحد
      numReviews: stats[0].numReviews
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      rating: 0,
      numReviews: 0
    });
  }
};

module.exports = mongoose.model('Review', reviewSchema);

