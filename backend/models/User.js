const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Auth
  googleId: { type: String, unique: true, sparse: true },
  email: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  avatar: { type: String, default: null },
  
  // Profile
  bio: { type: String, default: '' },
  location: { type: String, default: '' },
  website: { type: String, default: '' },
  
  // Relationships
  pets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Pet' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  // Preferences
  preferences: {
    darkMode: { type: Boolean, default: false },
    notifications: {
      vaccinations: { type: Boolean, default: true },
      appointments: { type: Boolean, default: true },
      community: { type: Boolean, default: true },
      marketplace: { type: Boolean, default: true }
    }
  },
  
  // Wishlist & Cart
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  cart: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, default: 1 }
    }
  ],
  
  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
