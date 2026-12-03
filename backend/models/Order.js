const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // Relationships
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Order Items
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 }
  }],
  
  // Totals
  subtotal: { type: Number, required: true },
  shippingCost: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  
  // Shipping
  shippingAddress: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  
  // Status
  status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'], default: 'pending' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  
  // Payment
  paymentMethod: { type: String, enum: ['credit_card', 'debit_card', 'paypal', 'google_pay', 'apple_pay'], required: true },
  transactionId: { type: String, default: '' },
  
  // Tracking
  trackingNumber: { type: String, default: null },
  carrier: { type: String, default: null },
  estimatedDelivery: { type: Date, default: null },
  
  // Dates
  orderDate: { type: Date, default: Date.now },
  shippedDate: { type: Date, default: null },
  deliveredDate: { type: Date, default: null },
  
  // Notes
  notes: { type: String, default: '' },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
