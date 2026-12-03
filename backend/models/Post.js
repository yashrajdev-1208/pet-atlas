const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  // Author
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', default: null },
  
  // Content
  caption: { type: String, required: true, maxlength: 2000 },
  images: [{ type: String }],
  
  // Engagement
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  shares: { type: Number, default: 0 },
  
  // Metadata
  category: { type: String, enum: ['update', 'photo', 'achievement', 'question', 'story', 'tips'], default: 'update' },
  tags: [{ type: String }],
  location: { type: String, default: null },
  
  // Stats
  engagement: {
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 }
  },
  
  // Moderation
  reported: { type: Boolean, default: false },
  reportedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Auto-update engagement counts
postSchema.methods.updateEngagementStats = function() {
  this.engagement.likes = this.likes.length;
  this.engagement.comments = this.comments.length;
  return this.save();
};

module.exports = mongoose.model('Post', postSchema);
