import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';

// Import routes
import authRouter from './routes/auth';
import chatRouter from './routes/chat';
import complianceRouter from './routes/compliance';
import documentsRouter from './routes/documents';
import emiRouter from './routes/emi';
import financeRouter from './routes/finance';
import recommendationsRouter from './routes/recommendations';
import reportsRouter from './routes/reports';
import servicesRouter from './routes/services';
import uploadRouter from './routes/upload';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS for production (Vercel) and local development
const corsOptions = {
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-chat-session-id', 'x-source-chunks'],
  exposedHeaders: ['x-chat-session-id', 'x-source-chunks'],
};
app.use(cors(corsOptions));
app.use(express.json());

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased to 1000 to prevent 429s on frontend notification polling
  message: { error: 'Too many requests from this IP, please try again after 15 minutes' },
  standardHeaders: true, 
  legacyHeaders: false, 
});

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 AI requests per `window` to protect Groq API limits
  message: { error: 'Too many AI requests from this IP. Please wait 15 minutes to prevent system overload.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply global rate limiter to all /api routes
app.use('/api', globalLimiter);

// Apply stricter AI rate limiter to heavy Groq endpoints
app.use('/api/chat', aiLimiter);
app.use('/api/upload', aiLimiter);
app.use('/api/compliance', aiLimiter);

// Routes
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api/compliance', complianceRouter);
app.use('/api/documents', documentsRouter);
app.use('/api/emi', emiRouter);
app.use('/api/finance', financeRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/upload', uploadRouter);

// Health check endpoint for the root URL
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome to the LoanSarthi Backend API! The server is running perfectly. 🚀',
    version: '1.0.0'
  });
});

// MongoDB connection
const MONGODB_URI = process.env.DATABASE_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/loansarthi';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
  });
