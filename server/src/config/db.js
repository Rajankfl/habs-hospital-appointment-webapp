import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('MONGODB_URI is not set - starting without a database connection');
    return;
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
