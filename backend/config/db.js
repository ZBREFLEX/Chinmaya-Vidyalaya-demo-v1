import mongoose from 'mongoose';

/**
 * Establish connection to MongoDB Atlas.
 * Reads the connection URI from the MONGODB_URI environment variable.
 * Throws if the initial connection fails so the server startup handler can exit cleanly.
 */
export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      console.error('Database connection failed: MONGODB_URI is missing. Create backend/.env from backend/.env.example and set a valid MongoDB Atlas URI.');
      throw new Error('MONGODB_URI is missing. Set it in the backend production environment.');
    }

    const conn = await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 10000 });

    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

export default connectDB;
