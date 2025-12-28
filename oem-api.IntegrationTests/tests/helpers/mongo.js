import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

export async function startInMemoryMongo() {
  const mongod = await MongoMemoryServer.create({
    instance: {
      ip: '127.0.0.1'
    }
  });
  const uri = mongod.getUri();
  process.env.MONGO_URL = uri;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  return { uri, stop: () => mongod.stop() };
}
