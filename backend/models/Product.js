const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  // Basic Info
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['food', 'toys', 'grooming', 'medicines', 'accessories', 'beds', 'clothing', 'healthcare'], required: true },
  
  // Images
  images: [{ type: String }],
  thumbnail: { type: String },
  
  // Pricing
  price: { type: Number, required: true },
  originalPrice: { type: Number, default: null },
  discount: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  
  // Details
  brand: { type: String, default: '' },
  sku: { type: String, unique: true },
  stock: { type: Number, required: true },
  weight: { type: String, default: '' },
  dimensions: { type: String, default: '' },
  
  // Pet Type
  suitableFor: [{ type: String, enum: ['dog', 'cat', 'other'] }],
  ageRange: { type: String, default: 'all' },
  
  // Reviews & Ratings
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  
  // Seller
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  seller_name: { type: String, default: 'Pet Atlas Store' },
  
  // Shipping
  shippingCost: { type: Number, default: 0 },
  shippingTime: { type: String, default: '2-3 days' },
  freeShipping: { type: Boolean, default: false },
  
  // Additional
  tags: [{ type: String }],
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);