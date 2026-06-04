import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    department: { type: String, default: '' },
    meeting: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting' },
    documentType: { type: String, default: 'PDF' },
    approvalStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Archived'], default: 'Pending' },
  },
  { timestamps: true },
);

export default mongoose.model('Document', documentSchema);
