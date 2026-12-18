const mongoose = require('mongoose');

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connect to MongoDB Atlas using MONGO_URI from environment variables.
 * Fails fast when MONGO_URI is missing so misconfiguration is caught at startup.
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri || typeof uri !== 'string' || !uri.trim()) {
    throw new Error('MONGO_URI environment variable is required to connect to MongoDB.');
  }

  const conn = await mongoose.connect(uri.trim(), {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

/**
 * Gracefully close the active Mongoose connection.
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Return a human-readable connection state for the health check endpoint.
 */
function getDatabaseStatus() {
  return READY_STATES[mongoose.connection.readyState] || 'unknown';
}

module.exports = {
  connectDB,
  disconnectDB,
  getDatabaseStatus,
};
