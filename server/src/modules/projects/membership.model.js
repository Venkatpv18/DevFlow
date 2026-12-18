import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    enum: ['owner', 'member'],
    required: true,
  },
}, {
  timestamps: true,
});

membershipSchema.index({ projectId: 1, userId: 1 }, { unique: true });
membershipSchema.index({ userId: 1, projectId: 1 });

export default mongoose.models.ProjectMembership
  || mongoose.model('ProjectMembership', membershipSchema);
