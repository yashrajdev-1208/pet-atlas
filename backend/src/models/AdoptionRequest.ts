import mongoose from 'mongoose';

const adoptionRequestSchema = new mongoose.Schema(
  {
    petId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    shelterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    applicationDetails: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('AdoptionRequest', adoptionRequestSchema);
