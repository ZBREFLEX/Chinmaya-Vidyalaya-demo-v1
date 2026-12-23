import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import connectDB from './config/db.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Backend is deployed behind a managed Node host proxy; needed for correct client IPs in rate limits.
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

function getAllowedOrigins() {
  const configured = [process.env.FRONTEND_URL, ...(process.env.FRONTEND_URLS || '').split(',')]
    .map(value => value?.trim()).filter(Boolean);
  if (process.env.NODE_ENV === 'production' && configured.length === 0) {
    throw new Error('Set FRONTEND_URL or FRONTEND_URLS to the deployed Vercel origin(s).');
  }
  const origins = new Set(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173']);
  for (const value of configured) {
    let url;
    try { url = new URL(value); } catch { throw new Error('FRONTEND_URL values must be valid origins.'); }
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== value.replace(/\/$/, '')) throw new Error('FRONTEND_URL values must contain only an origin, such as https://school.example.');
    origins.add(url.origin);
  }
  return origins;
}

function validateProductionEnvironment() {
  if (process.env.NODE_ENV !== 'production') return;
  const missing = ['MONGODB_URI', 'JWT_SECRET', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'INITIAL_ADMIN_SETUP_KEY'].filter(key => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  if (process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters in production.');
  if (process.env.INITIAL_ADMIN_SETUP_KEY.length < 32) throw new Error('INITIAL_ADMIN_SETUP_KEY must be at least 32 characters in production.');
}

validateProductionEnvironment();
const allowedOrigins = getAllowedOrigins();

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    const error = new Error('This website origin is not allowed to access the API.');
    error.status = 403;
    return callback(error);
  },
  credentials: true,
}));

// Request body parsing
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Routes
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);

// Centralized error handling
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB before accepting incoming requests
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

export default app;
