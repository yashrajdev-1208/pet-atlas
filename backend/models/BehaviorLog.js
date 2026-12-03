const mongoose = require('mongoose');

const behaviorLogSchema = new mongoose.Schema({
  // Relationships
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Behavior
  mood: { type: String, enum: ['happy', 'calm', 'anxious', 'aggressive', 'playful', 'sleepy'], required: true },
  energyLevel: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
  socialBehavior: [{ type: String }], // e.g., 'playful', 'friendly', 'withdrawn'
  
  // Issues
  issues: [{
    type: { type: String, enum: ['aggression', 'anxiety', 'fear', 'destructive', 'excessive_barking', 'other'] },
    description: { type: String },
    severity: { type: String, enum: ['mild', 'moderate', 'severe'], default: 'mild' }
  }],
  
  // Positive Behaviors
  achievements: [{ type: String }], // e.g., 'learned new command', 'calmed down in new situation'
  
  // Training
  trainingFocus: { type: String, default: '' },
  training_notes: { type: String, default: '' },
  
  // Environment
  environment: { type: String, default: '' }, // what was happening around the pet
  triggers: [{ type: String }],
  
  // Photos/Video
  attachments: [{ type: String }],
  
  // Date
  date: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BehaviorLog', behaviorLogSchema);