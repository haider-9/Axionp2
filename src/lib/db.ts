import mongoose from 'mongoose';
import dns from 'dns';

// Set DNS servers to resolve MongoDB Atlas SRV records reliably
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

if (!process.env.MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

const MONGODB_URI = process.env.MONGODB_URI;

declare global {
  var axionMongoConnection: Promise<typeof mongoose> | undefined;
}

async function dbConnect() {
  if (mongoose.connection.readyState === 1) return mongoose;

  if (!global.axionMongoConnection) {
    const opts = {
      bufferCommands: true, // Changed to true for better reliability
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000, // Increased timeout
      socketTimeoutMS: 45000, // Increased socket timeout
      connectTimeoutMS: 15000, // Increased connection timeout
      family: 4, // Use IPv4, skip trying IPv6
      retryWrites: true,
      retryReads: true,
      heartbeatFrequencyMS: 10000, // Added heartbeat
      maxIdleTimeMS: 30000, // Added max idle time
    };

    global.axionMongoConnection = mongoose.connect(MONGODB_URI!, opts).finally(() => {
      global.axionMongoConnection = undefined;
    });
  }

  return global.axionMongoConnection;
}

// Health check function
export async function checkConnection() {
  try {
    const conn = await dbConnect();
    await conn.connection.db?.admin().ping();
    const state = conn.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    return {
      status: states[state as keyof typeof states] || 'unknown',
      readyState: state
    };
  } catch (error) {
    return {
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export default dbConnect;