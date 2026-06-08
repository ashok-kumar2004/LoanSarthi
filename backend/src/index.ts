import express from 'express';
import cors from 'cors';
import { clerkMiddleware, requireAuth } from '@clerk/express';
import authRoutes from './routes/auth';
import uploadRoutes from './routes/upload';
import financeRoutes from './routes/finance';

// Note: Ensure CLERK_SECRET_KEY is loaded in environment before starting
// dotenv.config() can be added here if not loaded externally.
import * as dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Clerk middleware to parse incoming JWTs
app.use(clerkMiddleware());

// Unprotected route
app.get('/', (req, res) => {
  res.send('LoanSarthi AI API is running...');
});

// Optional: Keep custom auth routes if you need to handle Clerk webhooks
app.use('/api/auth', authRoutes);

// Protected routes: requireAuth() ensures the user is authenticated via Clerk
app.use('/api/upload', requireAuth(), uploadRoutes);
app.use('/api/finance', requireAuth(), financeRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
