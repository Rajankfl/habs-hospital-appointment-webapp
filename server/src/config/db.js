import mongoose from 'mongoose';
import User from '../models/User.js';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('MONGODB_URI is not set - starting without a database connection');
    return;
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
  // The email index changed in US-10 (unique only when an email is given).
  // syncIndexes replaces the old index in an existing database.
  await User.syncIndexes();
}
