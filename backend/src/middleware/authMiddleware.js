import { supabase, isLiveSupabase } from '../config/supabase.js';
import { config } from '../config/env.js';

export function isAdminUser(user) {
  if (!user) return false;
  const role = user.app_metadata?.role || user.user_metadata?.role;
  if (role === 'admin' || role === 'moderator') return true;
  if (user.email && config.adminEmails.includes(user.email.toLowerCase())) return true;
  return false;
}

/**
 * Optional auth middleware: extracts and verifies Supabase JWT if present,
 * attaching `req.user` without blocking anonymous visitors.
 */
export async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ') || !isLiveSupabase || !supabase) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (!error && user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens and continue as anonymous
  }
  next();
}

/**
 * Strict auth middleware: requires a valid Supabase JWT.
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in.',
    });
  }

  if (!isLiveSupabase || !supabase) {
    return res.status(503).json({
      success: false,
      error: 'Authentication service is unavailable in offline mode.',
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired session. Please sign in again.',
      });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      error: 'Failed to verify authentication token.',
    });
  }
}

/**
 * Admin RBAC middleware: requires authenticated user with admin/moderator privileges.
 */
export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Administrator privileges are required for this action.',
      });
    }
    next();
  });
}
