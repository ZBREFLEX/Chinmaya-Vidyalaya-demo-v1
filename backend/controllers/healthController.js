import mongoose from 'mongoose';

// Map Mongoose readyState codes to descriptive status strings
const connectionStates = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * @desc    API health check endpoint
 * @route   GET /api/health
 * @access  Public
 */
export const getHealth = (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = connectionStates[readyState] || 'unknown';

  res.status(readyState === 1 ? 200 : 503).json({
    success: true,
    message: 'Chinmaya Vidyalaya API is running',
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development',
  });
};
