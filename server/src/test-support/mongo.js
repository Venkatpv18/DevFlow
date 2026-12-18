import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabase } from '../config/database.js';

export async function startIsolatedMongo() {
  const database = await MongoMemoryServer.create();
  const databaseName = `devflow_test_${randomUUID().replaceAll('-', '')}`;

  try {
    await connectDatabase(database.getUri(databaseName));
  } catch (error) {
    await database.stop();
    throw error;
  }

  return {
    name: mongoose.connection.name,
    async close() {
      try {
        await mongoose.connection.dropDatabase();
      } finally {
        await mongoose.disconnect();
        await database.stop();
      }
    },
  };
}
