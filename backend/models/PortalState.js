import mongoose from 'mongoose';

const portalStateSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    state: { type: Object, default: {} },
  },
  { timestamps: true },
);

export default mongoose.model('PortalState', portalStateSchema);
