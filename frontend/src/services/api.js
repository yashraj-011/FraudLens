import axios from 'axios';
import { supabase } from './supabaseClient';

// In Vite dev mode, relative '/api' utilizes Vite's proxy configured in vite.config.js,
// avoiding hardcoded port mismatches and CORS issues.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach session token and Supabase JWT automatically
api.interceptors.request.use(async (config) => {
  let sessionToken = localStorage.getItem('fraudlens_session_token');
  if (!sessionToken) {
    sessionToken = `usr_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
    localStorage.setItem('fraudlens_session_token', sessionToken);
  }
  config.headers['x-session-token'] = sessionToken;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers['Authorization'] = `Bearer ${session.access_token}`;
    }
  } catch {
    // Proceed without JWT if Supabase session check fails
  }

  return config;
});

export const incidentApi = {
  create: (data) => api.post('/incidents', data),
  getAll: (params) => api.get('/incidents', { params }),
  getById: (id) => api.get(`/incidents/${id}`),
  getMatches: (id) => api.get(`/incidents/${id}/matches`),
  submitFeedback: (id, data) => api.post(`/incidents/${id}/feedback`, data),
  getAlerts: () => api.get('/incidents/alerts'),
  checkIdentifier: (q) => api.get('/incidents/check-identifier', { params: { q } }),
  createUnlockOrder: (payload) =>
    api.post('/incidents/unlock/create-order', typeof payload === 'string' ? { target_reference: payload } : payload),
  verifyUnlockPayment: (data) => api.post('/incidents/unlock/verify', data),
  getAdminMe: () => api.get('/incidents/admin/me'),
  getAdminQueue: () => api.get('/incidents/admin/queue'),
  updateModeration: (id, data) => api.patch(`/incidents/admin/${id}`, data),
  deleteIncident: (id) => api.delete(`/incidents/admin/${id}`),
  getAuditLog: () => api.get('/incidents/admin/audit-log'),
  exportIncidents: (format = 'json') =>
    api.get(`/incidents/admin/export?format=${format}`, {
      responseType: format === 'csv' ? 'blob' : 'json',
    }),
  createAlert: (data) => api.post('/incidents/admin/alerts', data),
  deleteAlert: (id) => api.delete(`/incidents/admin/alerts/${id}`),
};

export const statsApi = {
  getOverview: (range) => api.get('/stats/overview', { params: range ? { range } : {} }),
  getTrends: (range) => api.get('/stats/trends', { params: range ? { range } : {} }),
};

export const knowledgeApi = {
  getCategories: () => api.get('/knowledge-base/categories'),
  getJourney: (category) => api.get(`/knowledge-base/journeys/${encodeURIComponent(category)}`),
  getPatterns: () => api.get('/knowledge-base/patterns'),
  getSafety: (category) => api.get(`/knowledge-base/safety/${encodeURIComponent(category)}`),
};

export const sensitizationApi = {
  getTracks: (lang = 'en') => api.get('/sensitization/tracks', { params: { lang } }),
  getLesson: (id, lang = 'en') => api.get(`/sensitization/lessons/${id}`, { params: { lang } }),
  getProgress: () => api.get('/sensitization/progress'),
  saveProgress: (lesson_id, score) => api.post('/sensitization/progress', { lesson_id, score }),
  getChecklist: () => api.get('/sensitization/checklist'),
  saveChecklistItem: (item_id, checked) => api.post('/sensitization/checklist', { item_id, checked }),
  getAdminOverview: () => api.get('/sensitization/admin/overview'),
  createAdminLesson: (data) => api.post('/sensitization/admin/lessons', data),
  updateAdminLesson: (id, status) => api.patch(`/sensitization/admin/lessons/${id}`, { status }),
};

export const videoApi = {
  getTrending: (category) => api.get('/videos/trending', { params: category && category !== 'All' ? { category } : {} }),
  addAdminVideo: (data) => api.post('/videos/admin', data),
  deleteAdminVideo: (id) => api.delete(`/videos/admin/${id}`),
};

export const legalApi = {
  submitGrievance: (data) => api.post('/legal/grievance', data),
};

export const radarApi = {
  getSummary: (params) => api.get('/radar/summary', { params }),
  getCities: () => api.get('/radar/cities'),
  getNearby: (params) => api.get('/radar/nearby', { params }),
  geocodePlace: (q) => api.get('/radar/geocode', { params: { q } }),
  pingCity: (data) => api.post('/radar/ping', data),
  getAdminPings: () => api.get('/radar/admin/pings'),
  deleteAdminPing: (id) => api.delete(`/radar/admin/pings/${id}`),
};

export const challengeApi = {
  getQuestions: () => api.get('/challenge/questions'),
  gradeFree: (answers, question_ids) => api.post('/challenge/grade', { answers, question_ids }),
  listContests: () => api.get('/challenge/contests'),
  getContest: (code) => api.get(`/challenge/contests/${encodeURIComponent(code)}`),
  createOrder: (code) => api.post(`/challenge/contests/${encodeURIComponent(code)}/create-order`),
  verifyPayment: (code, data) => api.post(`/challenge/contests/${encodeURIComponent(code)}/verify-payment`, data),
  startAttempt: (code, data) => api.post(`/challenge/contests/${encodeURIComponent(code)}/start`, data),
  submitEntry: (code, data) => api.post(`/challenge/contests/${encodeURIComponent(code)}/submit`, data),
  listAdminContests: () => api.get('/challenge/admin/contests'),
  createAdminContest: (data) => api.post('/challenge/admin/contests', data),
  updateAdminContestStatus: (code, status) => api.patch(`/challenge/admin/contests/${encodeURIComponent(code)}`, { status }),
  deleteAdminContest: (code) => api.delete(`/challenge/admin/contests/${encodeURIComponent(code)}`),
  exportContestCsv: (code) => api.get(`/challenge/admin/contests/${encodeURIComponent(code)}/export`, { responseType: 'blob' }),
};

export const familyApi = {
  getCatalogs: () => api.get('/family/catalogs'),
  getCircles: () => api.get('/family/circles'),
  createCircle: (data) => api.post('/family/circles', data),
  joinCircle: (data) => api.post('/family/circles/join', data),
  getDashboard: (circleId) => api.get(`/family/circles/${circleId}/dashboard`),
  updateCircle: (circleId, data) => api.patch(`/family/circles/${circleId}`, data),
  deleteCircle: (circleId) => api.delete(`/family/circles/${circleId}`),
  addMember: (circleId, data) => api.post(`/family/circles/${circleId}/members`, data),
  updateMember: (circleId, memberId, data) => api.patch(`/family/circles/${circleId}/members/${memberId}`, data),
  updateConsent: (circleId, memberId, data) => api.patch(`/family/circles/${circleId}/members/${memberId}/consent`, data),
  removeMember: (circleId, memberId) => api.delete(`/family/circles/${circleId}/members/${memberId}`),
  createTriage: (circleId, data) => api.post(`/family/circles/${circleId}/triage`, data),
  resolveTriage: (circleId, requestId, data) => api.patch(`/family/circles/${circleId}/triage/${requestId}`, data),
  toggleChecklist: (circleId, data) => api.post(`/family/circles/${circleId}/checklist`, data),
};

export default api;
