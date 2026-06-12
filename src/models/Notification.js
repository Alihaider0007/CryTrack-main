// ============================================
// parentBackend/src/models/Notification.js
// NEW MODEL FOR NOTIFICATIONS
// ============================================

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['routine', 'cry_alert', 'general'],
    default: 'general'
  },
  related_id: {
    type: mongoose.Schema.Types.ObjectId,
    // Can reference Baby, Routine, or CryRecord
  },
  is_read: {
    type: Boolean,
    default: false
  },
  scheduled_time: {
    type: Date
  }
}, {
  timestamps: true
});

notificationSchema.index({ user_id: 1, is_read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);