import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100,
  },
  key: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    minlength: 2,
    maxlength: 12,
    match: /^[A-Z0-9][A-Z0-9-]*$/,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: '',
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  issueSequence: {
    type: Number,
    min: 0,
    default: 0,
  },
  status: {
    type: String,
    enum: ['active', 'archived'],
    default: 'active',
  },
}, {
  timestamps: true,
});

projectSchema.index({ ownerId: 1, status: 1 });

export default mongoose.models.Project || mongoose.model('Project', projectSchema);
