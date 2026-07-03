import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { seedDemoData } from './seedDemoData';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import app from './app';

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cassanova';
const USE_MEMORY_DB = process.env.USE_MEMORY_DB === 'true';

let memoryServer: MongoMemoryServer | undefined;

async function getMongoUri() {
  if (!USE_MEMORY_DB) {
    return MONGODB_URI;
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();

  return memoryServer.getUri();
}

async function startServer() {
  try {
    const mongoUri = await getMongoUri();

    await mongoose.connect(mongoUri);
    console.log(USE_MEMORY_DB ? 'Connected to in-memory MongoDB' : 'Connected to MongoDB');

    if (process.env.SEED_DEMO_DATA !== 'false') {
      await seedDemoData();
      console.log('Demo data ready');
    }

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exitCode = 1;
  }
}

async function shutdown() {
  await mongoose.disconnect();
  await memoryServer?.stop();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();

export default app;
