import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  number: {
    type: Number,
    required: true,
    min: 1,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 200,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 5000,
    default: '',
  },
  type: {
    type: String,
    enum: ['bug', 'feature', 'task'],
    default: 'task',
  },
  status: {
    type: String,
    enum: ['backlog', 'todo', 'in_progress', 'done'],
    default: 'backlog',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  assigneeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  sprintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sprint',
    default: null,
  },
  releaseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Release',
    default: null,
  },
}, {
  timestamps: true,
});

issueSchema.index({ projectId: 1, number: 1 }, { unique: true });
issueSchema.index({ projectId: 1, status: 1 });
issueSchema.index({ projectId: 1, sprintId: 1, status: 1 });

export default mongoose.models.Issue || mongoose.model('Issue', issueSchema);
