import mongoose from 'mongoose';

let isConnecting = false;
let connectionPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  
  if (isConnecting && connectionPromise) {
    return connectionPromise;
  }
  
  try {
    isConnecting = true;
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/logsmith';
    connectionPromise = mongoose.connect(uri);
    const conn = await connectionPromise;
    console.log(`MongoDB Connected: ${conn.connection.host || '127.0.0.1'}`);
    isConnecting = false;
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    isConnecting = false;
    process.exit(1);
  }
};
