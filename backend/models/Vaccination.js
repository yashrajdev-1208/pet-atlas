const mongoose = require('mongoose');

const vaccinationSchema = new mongoose.Schema({
  // Relationships
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  veterinarian: { type: mongoose.Schema.Types.ObjectId, ref: 'Veterinarian', default: null },
  
  // Vaccine Details
  name: { type: String, required: true },
  type: { type: String, enum: ['rabies', 'dhpp', 'bordetella', 'leptospirosis', 'lyme', 'other'], required: true },
  manufacturer: { type: String, default: '' },
  batchNumber: { type: String, default: '' },
  
  // Dates
  dateAdministered: { type: Date, required: true },
  nextDueDate: { type: Date, default: null },
  expiryDate: { type: Date, default: null },
  
  // Records
  certificateNumber: { type: String, unique: true, sparse: true },
  certificate: { type: String, default: null }, // file path
  
  // Reminder
  upcomingReminder: { type: Boolean, default: false },
  reminderSentAt: { type: Date, default: null },
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vaccination', vaccinationSchema);