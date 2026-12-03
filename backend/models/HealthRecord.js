const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
  // Relationships
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  veterinarian: { type: mongoose.Schema.Types.ObjectId, ref: 'Veterinarian', default: null },
  
  // Record Type
  type: { type: String, enum: ['checkup', 'surgery', 'treatment', 'test', 'diagnosis', 'prescription', 'note'], required: true },
  title: { type: String, required: true },
  
  // Details
  description: { type: String, required: true },
  findings: { type: String, default: '' },
  treatment: { type: String, default: '' },
  notes: { type: String, default: '' },
  
  // Medical Info
  symptoms: [{ type: String }],
  diagnosis: { type: String, default: '' },
  prescription: {
    medication: { type: String, default: '' },
    dosage: { type: String, default: '' },
    frequency: { type: String, default: '' },
    duration: { type: String, default: '' }
  },
  
  // Vitals (if applicable)
  vitals: {
    temperature: { type: Number, default: null },
    heartRate: { type: Number, default: null },
    weight: { type: Number, default: null }
  },
  
  // Documents
  attachments: [{ type: String }],
  
  recordDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HealthRecord', healthRecordSchema);