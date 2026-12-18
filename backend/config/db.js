import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Establish connection to MongoDB Atlas.
 * Reads the connection URI from the MONGODB_URI environment variable.
 * Exits the process if initial connection fails.
 */
export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      console.error('Database connection failed: MONGODB_URI is missing. Create backend/.env from backend/.env.example and set a valid MongoDB Atlas URI.');
      process.exit(1);
    }

    const conn = await mongoose.connect(mongoURI);

    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
