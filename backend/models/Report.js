import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    reportType: { type: String, enum: ['Meeting', 'User Activity', 'Department'], default: 'Meeting' },
    meeting: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting' },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    summary: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
  },
  { timestamps: true },
);

export default mongoose.model('Report', reportSchema);
