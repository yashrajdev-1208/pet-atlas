import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema(
  {
    vetId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    petId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
    prescription: { type: String },
    videoLink: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Consultation', consultationSchema);
