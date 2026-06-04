import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: 'Update' },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdFor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export default mongoose.model('Notification', notificationSchema);
