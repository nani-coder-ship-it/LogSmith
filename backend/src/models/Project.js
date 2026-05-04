import mongoose from 'mongoose';
import crypto from 'crypto';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  apiKey: {
    type: String,
    unique: true,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

// Generate an API key before saving a new project
projectSchema.pre('validate', function(next) {
  if (this.isNew && !this.apiKey) {
    this.apiKey = 'ls_' + crypto.randomBytes(24).toString('hex');
  }
  next();
});

export const Project = mongoose.model('Project', projectSchema);
