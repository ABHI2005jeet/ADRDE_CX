import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
  {
    itemId: { type: String, required: true, unique: true },
    itemName: { type: String, required: true },
    department: { type: String, default: '' },
    assignedTo: { type: String, default: '' },
    status: { type: String, enum: ['Available', 'Assigned', 'Maintenance', 'Requested', 'Retired'], default: 'Available' },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export default mongoose.model('Inventory', inventorySchema);
