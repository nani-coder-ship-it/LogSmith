import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    index: true,
  },
  level: {
    type: String,
    enum: ['info', 'warn', 'error', 'debug', 'fatal'],
    default: 'info',
    index: true,
  },
  message: {
    type: String,
    required: true,
  },
  meta: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  }
});

export const Log = mongoose.model('Log', logSchema);
