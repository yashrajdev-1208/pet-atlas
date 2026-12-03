const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  // Relationships
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Review Target (can be product or vet/service)
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null, sparse: true },
  veterinarianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Veterinarian', default: null, sparse: true },
  
  // Pet (optional)
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', default: null },
  
  // Review Content
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true },
  text: { type: String, required: true },\n  \n  // Media\n  images: [{ type: String }],\n  \n  // Feedback\n  helpful: { type: Number, default: 0 },\n  unhelpful: { type: Number, default: 0 },\n  \n  // Moderation\n  verified: { type: Boolean, default: false },\n  reported: { type: Boolean, default: false },\n  \n  createdAt: { type: Date, default: Date.now },\n  updatedAt: { type: Date, default: Date.now }\n});\n\nmodule.exports = mongoose.model('Review', reviewSchema);
