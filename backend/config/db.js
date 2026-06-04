import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  global.mongoConnected = false;

  if (!uri) {
    console.warn('MONGODB_URI not set. Backend will use local JSON fallback storage.');
    return false;
  }

  try {
    await mongoose.connect(uri);
    global.mongoConnected = true;
    console.log('MongoDB connected');
    return true;
  } catch (error) {
    console.warn(`MongoDB connection failed. Using local fallback. Reason: ${error.message}`);
    return false;
  }
}
