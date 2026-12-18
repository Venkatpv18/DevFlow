import mongoose from 'mongoose';

const sprintSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100,
  },
  goal: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: '',
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['planned', 'active', 'completed'],
    default: 'planned',
  },
}, {
  timestamps: true,
});

sprintSchema.index({ projectId: 1, status: 1 });
sprintSchema.index({ projectId: 1, startDate: 1 });

export default mongoose.models.Sprint || mongoose.model('Sprint', sprintSchema);
