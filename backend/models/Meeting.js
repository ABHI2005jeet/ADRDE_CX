import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema(
  {
    meetingId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    date: { type: String, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    department: { type: String, default: '' },
    priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
    agendaNotes: { type: String, default: '' },
    participants: [{ type: String }],
    attachments: [{ name: String, url: String, type: String }],
    status: {
      type: String,
      enum: ['Draft', 'Under Review', 'Pending Approval', 'Approved', 'Rejected', 'Published'],
      default: 'Draft',
    },
    approvalDetails: {
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      remarks: { type: String, default: '' },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export default mongoose.model('Meeting', meetingSchema);
