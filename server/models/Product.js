const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
  },
  category: {
    type: String,
    required: [true, 'Please provide a category'],
  },
  brand: {
    type: String,
    required: [true, 'Please provide a brand'],
  },
  gender: {
    type: String,
    enum: ['men', 'women', 'kids', 'unisex'],
    required: true,
  },
  size: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    required: true,
  },
  material: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  discountPrice: {
    type: Number,
    min: 0,
  },
  condition: {
    type: String,
    enum: ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'],
    required: true,
  },
  productType: {
    type: String,
    enum: ['new', 'used'],
    required: true,
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 1,
  },
  tags: {
    type: [String],
    default: [],
  },
  images: {
    type: [String],
    required: [true, 'Please provide at least one image'],
  },
  seller: {
    type: String, // Changed from ObjectId to String for MySQL user IDs
    required: true,
  },
  sellerRole: {
    type: String,
    enum: ['seller', 'dealer'],
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'rejected'],
    default: 'active',
  },
  location: {
    type: String,
    required: true,
  },
  shippingInfo: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Product', productSchema);
