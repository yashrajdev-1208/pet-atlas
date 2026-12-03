const mongoose = require('mongoose');

const nutritionLogSchema = new mongoose.Schema({
  // Relationships
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Food Info
  foodName: { type: String, required: true },
  brand: { type: String, default: '' },
  type: { type: String, enum: ['dry', 'wet', 'raw', 'homemade', 'treats'], required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'grams' },
  calories: { type: Number, default: null },
  
  // Nutrition
  ingredients: [{ type: String }],
  allergensPresent: [{ type: String }],
  
  // Meal Details
  mealTime: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], default: 'breakfast' },
  date: { type: Date, required: true },
  
  // Observation
  appetite: { type: String, enum: ['poor', 'normal', 'excellent'], default: 'normal' },
  notes: { type: String, default: '' },
  
  // Side Effects
  issues: [{ type: String }],
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('NutritionLog', nutritionLogSchema);