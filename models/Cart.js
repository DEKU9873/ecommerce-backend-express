const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'الكمية يجب أن تكون على الأقل 1'],
    default: 1
  },
  price: {
    type: Number,
    required: true
  }
}, { toJSON: { virtuals: true }, toObject: { virtuals: true } });

cartItemSchema.virtual('totalProductPrice').get(function() {
  return this.price * this.quantity;
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  totalPrice: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

cartSchema.virtual('totalPriceBeforeDiscount').get(function() {
  return this.items.reduce((total, item) => {
    const price = item.product && item.product.price ? item.product.price : item.price;
    return total + (price * item.quantity);
  }, 0);
});

cartSchema.virtual('totalDiscount').get(function() {
  return this.totalPriceBeforeDiscount - this.totalPrice;
});

// حساب إجمالي السعر قبل الحفظ
cartSchema.pre('save', function(next) {
  this.totalPrice = this.items.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
  next();
});

module.exports = mongoose.model('Cart', cartSchema);

