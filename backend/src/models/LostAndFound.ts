import mongoose from 'mongoose';

const lostAndFoundSchema = new mongoose.Schema(
  {
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    petId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet' }, // Optional if pet is found but not in system
    type: { type: String, enum: ['lost', 'found'], required: true },
    lastSeenLocation: {
      lat: Number,
      lng: Number,
      address: String,
    },
    description: { type: String, required: true },
    images: [{ type: String }],
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  },
  { timestamps: true }
);

export default mongoose.model('LostAndFound', lostAndFoundSchema);
