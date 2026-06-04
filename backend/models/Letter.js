import mongoose from 'mongoose';

const letterSchema = new mongoose.Schema(
  {
    letterId: { type: String, required: true, unique: true },
    subject: { type: String, required: true },
    type: { type: String, enum: ['Incoming', 'Outgoing', 'Draft'], default: 'Draft' },
    department: { type: String, default: '' },
    status: { type: String, enum: ['Draft', 'Pending', 'Approved', 'Archived'], default: 'Draft' },
    fileUrl: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export default mongoose.model('Letter', letterSchema);
