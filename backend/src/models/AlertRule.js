import mongoose from 'mongoose';

const alertRuleSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  condition: {
    level: {
      type: String,
      enum: ['info', 'warn', 'error', 'debug', 'fatal', 'any'],
      default: 'error',
    },
    // The query string to search for in log messages
    query: {
      type: String,
      default: '',
    },
    // e.g. "count > 10 in 5 minutes"
    threshold: {
      type: Number,
      default: 1, // trigger if count >= threshold
    },
    timeWindowMin: {
      type: Number,
      default: 5, // time window in minutes
    }
  },
  action: {
    type: {
      type: String,
      enum: ['email', 'webhook'],
      required: true,
    },
    target: {
      type: String, // email address or webhook URL
      required: true,
    }
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastTriggeredAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export const AlertRule = mongoose.model('AlertRule', alertRuleSchema);
