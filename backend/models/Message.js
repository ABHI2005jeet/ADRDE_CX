import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    subject: { type: String, default: '' },
    body: { type: String, required: true },
    channel: { type: String, enum: ['Internal Mail', 'Chat', 'Team Message'], default: 'Internal Mail' },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);

export default mongoose.model('Message', messageSchema);
