import mongoose from 'mongoose';
import { config } from './config.js';

export async function connectDb() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  mongoose.set('strictQuery', false);
  await mongoose.connect(config.mongoUrl, {
    serverSelectionTimeoutMS: 5000
  });
  return mongoose.connection;
}
