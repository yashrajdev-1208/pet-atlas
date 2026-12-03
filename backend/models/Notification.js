const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  // Recipient
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Notification Type
  type: {
    type: String,
    enum: [
      'appointment_reminder',
      'vaccination_due',
      'health_alert',
      'post_like',
      'post_comment',
      'new_follower',
      'message',
      'order_update',
      'product_available',
      'community_feature',
      'system'
    ],
    required: true
  },
  
  // Content
  title: { type: String, required: true },\n  message: { type: String, required: true },\n  \n  // Related Entity\n  relatedEntity: {\n    type: { type: String, enum: ['appointment', 'vaccination', 'pet', 'post', 'user', 'order', 'product', 'message'] },\n    id: { type: mongoose.Schema.Types.ObjectId }\n  },\n  \n  // Action\n  actionUrl: { type: String, default: null },\n  actionText: { type: String, default: null },\n  \n  // Status\n  read: { type: Boolean, default: false },\n  readAt: { type: Date, default: null },\n  \n  // Delivery\n  channels: [{ type: String, enum: ['in_app', 'email', 'push'], default: 'in_app' }],\n  sentAt: { type: Date, default: Date.now },\n  \n  // Priority\n  priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },\n  \n  createdAt: { type: Date, default: Date.now }\n});\n\nmodule.exports = mongoose.model('Notification', notificationSchema);
