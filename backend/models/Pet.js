const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  // Basic Info
  name: { type: String, required: true },
  species: { type: String, enum: ['dog', 'cat', 'other'], required: true },
  breed: { type: String, required: true },
  birthDate: { type: Date, required: true },
  gender: { type: String, enum: ['male', 'female'], required: true },
  color: { type: String, default: '' },
  
  // Ownership
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Physical Info
  weight: [
    {
      date: { type: Date, default: Date.now },
      value: { type: Number }, // in kg
      unit: { type: String, default: 'kg' }
    }
  ],
  height: { type: Number }, // in cm
  
  // Health
  microchipId: { type: String, default: null },
  bloodType: { type: String, default: null },
  allergies: [{ type: String }],
  medications: [
    {
      name: { type: String },
      dosage: { type: String },
      frequency: { type: String },
      startDate: { type: Date },
      endDate: { type: Date }
    }
  ],
  vaccinationRecords: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vaccination' }],
  healthRecords: [{ type: mongoose.Schema.Types.ObjectId, ref: 'HealthRecord' }],
  
  // Behavior
  behaviorLog: [{ type: mongoose.Schema.Types.ObjectId, ref: 'BehaviorLog' }],
  traits: {
    energyLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    socialWith: {
      people: { type: Boolean, default: true },
      dogs: { type: Boolean, default: true },
      cats: { type: Boolean, default: true }
    },
    neutered: { type: Boolean, default: false },
    trainedCommands: [{ type: String }]
  },
  
  // Activity & Nutrition
  activityLog: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ActivityLog' }],
  nutritionLog: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NutritionLog' }],
  currentFood: {
    name: { type: String, default: '' },
    brand: { type: String, default: '' },
    type: { type: String, enum: ['dry', 'wet', 'raw', 'homemade'], default: 'dry' },
    dailyAmount: { type: String, default: '' },
    frequency: { type: String, default: '2 times daily' }
  },
  
  // Profile
  profileImage: { type: String, default: null },
  bio: { type: String, default: '' },
  documents: [
    {
      type: { type: String, enum: ['vaccination', 'medical', 'adoption', 'other'] },
      file: { type: String },
      uploadedAt: { type: Date, default: Date.now }
    }
  ],
  
  // Adoption Info (if adoptable)
  adoptable: { type: Boolean, default: false },
  adoptedFrom: { type: String, default: null },
  adoptionDate: { type: Date, default: null },
  adoptionStory: { type: String, default: null },
  
  // Digital ID
  digitalId: { type: String, unique: true, sparse: true },
  digitalIdQR: { type: String, default: null },
  
  // Community & Social
  posts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pet', petSchema);
