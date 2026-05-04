import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  rule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AlertRule',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed'],
    default: 'pending',
  },
  message: {
    type: String,
    required: true,
  },
  error: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export const Notification = mongoose.model('Notification', notificationSchema);
