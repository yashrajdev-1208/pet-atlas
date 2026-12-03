const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  // Relationships
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Activity Info
  type: { type: String, enum: ['walk', 'play', 'exercise', 'rest', 'training', 'other'], required: true },
  duration: { type: Number }, // in minutes
  distance: { type: Number, default: null }, // in km
  intensity: { type: String, enum: ['light', 'moderate', 'vigorous'], default: 'moderate' },
  
  // Location
  location: { type: String, default: '' },
  coordinates: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },
  
  // Details
  description: { type: String, default: '' },
  mood: { type: String, enum: ['happy', 'energetic', 'calm', 'tired', 'anxious'], default: 'happy' },
  image: { type: String, default: null },
  
  // Timestamp
  date: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);