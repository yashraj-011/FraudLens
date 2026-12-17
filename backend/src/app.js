import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { isLiveSupabase } from './config/supabase.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import incidentRoutes from './routes/incidentRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import sensitizationRoutes from './routes/sensitizationRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import { requireAuth } from './middleware/authMiddleware.js';
import { EmailService } from './services/emailService.js';

const app = express();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-session-token'],
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Global rate limiting
app.use('/api/', apiLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'FraudLens REST API',
    timestamp: new Date().toISOString(),
    database: isLiveSupabase ? 'supabase_connected' : 'hybrid_storage_active',
  });
});

// Primary API routes
app.use('/api/incidents', incidentRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/knowledge-base', knowledgeRoutes);
app.use('/api/sensitization', sensitizationRoutes);
app.use('/api/videos', videoRoutes);

// First-time login welcome email (sent once per user via Brevo)
app.post('/api/auth/welcome', requireAuth, async (req, res, next) => {
  try {
    const result = await EmailService.sendFirstLoginEmail(req.user);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// Catch 404
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// Centralized error handler
app.use(errorHandler);

export default app;
