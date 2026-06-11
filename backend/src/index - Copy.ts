import express from 'express';
import cors from 'cors';
import { clerkMiddleware, getAuth } from '@clerk/express';
import authRoutes from './routes/auth';
import uploadRoutes from './routes/upload';
import financeRoutes from './routes/finance';
import { connectDB } from './db';
import chatRoutes from './routes/chat';
import emiRoutes from './routes/emi';
import recommendationRoutes from './routes/recommendations';
import reportRoutes from './routes/reports';
import serviceRoutes from './routes/services';
import documentsRoutes from './routes/documents';
import complianceRoutes from './routes/compliance';

// Note: Ensure CLERK_SECRET_KEY is loaded in environment before starting
import * as dotenv from 'dotenv';
dotenv.config();

// Enable Clerk backend verification for strict security
const hasClerkSecret = !!process.env.CLERK_SECRET_KEY;

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  exposedHeaders: ['x-source-chunks', 'x-chat-session-id']
}));
app.use(express.json());

// Initialize Clerk middleware to parse incoming JWTs only if key is real
if (hasClerkSecret) {
  app.use(clerkMiddleware());
} else {
  // If no secret, inject a dummy middleware so requests don't crash
  app.use((req, res, next) => {
    (req as any).auth = { userId: "mock_user_123" };
    next();
  });
}

// Unprotected route
app.get('/', (req, res) => {
  res.send('LoanSarthi AI API is running...');
});

// Optional: Keep custom auth routes if you need to handle Clerk webhooks
app.use('/api/auth', authRoutes);

const requireAuthMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const auth = getAuth(req);
  if (!auth || !auth.userId) {
    return res.status(401).json({ error: "Unauthenticated: Missing or invalid token." });
  }
  // Make auth available to downstream routes
  (req as any).auth = auth;
  next();
};

// Conditional middleware: only require auth if the key is real
const optionalAuth = () => {
  return hasClerkSecret ? requireAuthMiddleware : (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Mock user context so routes don't crash
    if (!(req as any).auth) (req as any).auth = { userId: "mock_user_123" };
    next();
  };
};

if (!hasClerkSecret) {
  console.warn("WARNING: CLERK_SECRET_KEY is missing. Authentication is BYPASSED for testing.");
}

// Protected routes: optionalAuth ensures testing can continue even without API keys!
app.use('/api/upload', optionalAuth(), uploadRoutes);
app.use('/api/finance', optionalAuth(), financeRoutes);
app.use('/api/chat', optionalAuth(), chatRoutes);
app.use('/api/emi', optionalAuth(), emiRoutes);
app.use('/api/recommendations', optionalAuth(), recommendationRoutes);
app.use('/api/reports', optionalAuth(), reportRoutes);
app.use('/api/services', optionalAuth(), serviceRoutes);
app.use('/api/documents', optionalAuth(), documentsRoutes);
app.use('/api/compliance', optionalAuth(), complianceRoutes);

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Server running on port ${PORT}`);
});
