import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { supabase, isLiveSupabase } from './config/supabase.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import incidentRoutes from './routes/incidentRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import sensitizationRoutes from './routes/sensitizationRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import radarRoutes from './routes/radarRoutes.js';
import challengeRoutes from './routes/challengeRoutes.js';
import familyRoutes from './routes/familyRoutes.js';
import { requireAuth, requireAdmin } from './middleware/authMiddleware.js';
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
app.use('/api/radar', radarRoutes);
app.use('/api/challenge', challengeRoutes);
app.use('/api/family', familyRoutes);

// First-time login welcome email (sent once per user via Brevo)
app.post('/api/auth/welcome', requireAuth, async (req, res, next) => {
  try {
    const result = await EmailService.sendFirstLoginEmail(req.user);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// Password reset email via Supabase Admin generateLink + Brevo REST API
app.post('/api/auth/forgot-password', async (req, res, next) => {
  try {
    const { email, redirectTo } = req.body;
    const result = await EmailService.sendPasswordResetEmail(
      String(email || '').trim(),
      redirectTo || `${config.corsOrigin}/reset-password`
    );
    res.json({ success: true, data: result });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
});

// Grievance Redressal & Takedown / Data Erasure Requests (IT Rules 2021 / DPDP Act 2023)
const grievanceRequests = [];
app.post('/api/legal/grievance', async (req, res, next) => {
  try {
    const { request_type, target_reference, requester_email, reason } = req.body;
    if (!requester_email?.trim() || !reason?.trim() || reason.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address and a clear reason (at least 10 characters).',
      });
    }
    const ticket = {
      id: `GRV-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      request_type: request_type || 'Content Takedown',
      target_reference: String(target_reference || '').trim(),
      requester_email: requester_email.trim(),
      reason: reason.trim(),
      status: 'received',
      created_at: new Date().toISOString(),
    };
    grievanceRequests.unshift(ticket);
    if (isLiveSupabase && supabase) {
      supabase.from('grievance_requests').insert([ticket]).then(() => {}).catch(() => {});
    }
    res.status(201).json({ success: true, data: ticket });
  } catch (error) {
    next(error);
  }
});

app.get('/api/legal/grievances', requireAdmin, (req, res) => {
  res.json({ success: true, data: grievanceRequests });
});

// Catch 404
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// Centralized error handler
app.use(errorHandler);

export default app;
