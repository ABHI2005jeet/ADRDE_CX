import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    employeeId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['Admin', 'Para Head', 'Scientist', 'Technical Engineer / Officer', 'Staff', 'Contractual Worker', 'Intern'],
      default: 'Intern',
    },
    department: { type: String, default: '' },
    contact: { type: String, default: '' },
    profileImage: { type: String, default: '' },
    resetToken: { type: String, default: '' },
    resetTokenExpires: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
