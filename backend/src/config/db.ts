import mongoose from 'mongoose';

let dbConnected = false;

export const isDbConnected = (): boolean => {
  return dbConnected && mongoose.connection.readyState === 1;
};

export const connectDB = async (): Promise<boolean> => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/smartpaws';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    dbConnected = true;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error: any) {
    dbConnected = false;
    console.warn(`MongoDB unavailable (${error.message}). Running with local in-memory data store.`);
    return false;
  }
};
