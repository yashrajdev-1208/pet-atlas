const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Relationships
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  veterinarian: { type: mongoose.Schema.Types.ObjectId, ref: 'Veterinarian', required: true },
  
  // Appointment Details
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  duration: { type: Number, default: 30 }, // in minutes
  type: { type: String, enum: ['checkup', 'vaccination', 'grooming', 'emergency', 'surgery', 'consultation'], required: true },
  reason: { type: String, required: true },
  
  // Status
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  notes: { type: String, default: '' },
  
  // Reminder
  reminderSent: { type: Boolean, default: false },
  reminderSentAt: { type: Date, default: null },
  
  // Results (after appointment)
  results: {
    notes: { type: String, default: '' },
    prescription: { type: String, default: '' },
    nextAppointment: { type: Date, default: null },
    documents: [{ type: String }]
  },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Appointment', appointmentSchema);