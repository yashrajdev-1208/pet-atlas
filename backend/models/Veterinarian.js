const mongoose = require('mongoose');

const veterinarianSchema = new mongoose.Schema({
  // Business Info
  name: { type: String, required: true },
  clinicName: { type: String, required: true },
  type: { type: String, enum: ['veterinarian', 'emergency', 'groomer', 'trainer', 'boarding'], required: true },
  bio: { type: String, default: '' },
  specializations: [{ type: String }],
  
  // Contact
  email: { type: String, required: true },
  phone: { type: String, required: true },
  website: { type: String, default: '' },
  
  // Location
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  country: { type: String, required: true },
  postalCode: { type: String, required: true },
  coordinates: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  
  // Rating
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
  
  // Hours
  hours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  emergencyAvailable: { type: Boolean, default: false },
  
  // Image
  image: { type: String, default: null },
  
  // Appointments
  appointments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' }],
  
  // Verification
  verified: { type: Boolean, default: false },
  licenseNumber: { type: String, default: '' },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Create geospatial index for location queries
veteriaarianSchema.index({ 'coordinates': '2dsphere' });

module.exports = mongoose.model('Veterinarian', veterinarianSchema);