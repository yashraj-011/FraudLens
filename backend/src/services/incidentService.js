import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { supabase, isLiveSupabase } from '../config/supabase.js';
import { sanitizeText, detectSensitiveContent } from '../utils/sanitizer.js';
import { calculateIncidentSimilarity } from '../utils/similarityEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEEDS_PATH = path.resolve(__dirname, '../../../database/seeds/synthetic_incidents.json');

// In-memory / local cache seeded with synthetic incident dataset
let localIncidents = [];
try {
  if (fs.existsSync(SEEDS_PATH)) {
    const rawData = fs.readFileSync(SEEDS_PATH, 'utf-8');
    localIncidents = JSON.parse(rawData).map((inc, idx) => ({
      ...inc,
      id: inc.id || `syn-${idx + 1}`,
      created_at: inc.created_at || new Date(inc.incident_date).toISOString(),
    }));
  }
} catch (err) {
  console.error('[IncidentService] Error loading synthetic seed file:', err.message);
}

// Sync from Supabase on launch if connected
if (isLiveSupabase && supabase) {
  (async () => {
    try {
      const { data, error } = await supabase.from('incidents').select('*');
      if (!error && data && data.length > 0) {
        console.log(`[Database] Loaded ${data.length} records from Supabase`);
        // Merge Supabase records with seed data (Supabase takes precedence)
        const dbRefs = new Set(data.map(d => d.public_reference));
        localIncidents = [...data, ...localIncidents.filter(l => !dbRefs.has(l.public_reference))];
      }
    } catch (err) {
      console.warn('[Database] Initial Supabase fetch notice:', err.message);
    }
  })();
}

function generatePublicReference() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `FL-25-${rand}`;
}

export class IncidentService {
  static async createIncident(data) {
    const publicRef = generatePublicReference();
    const fullNarrative = `${data.title}. ${data.description || ''} ${data.start_description || ''} ${data.progression_description || ''} ${data.conclusion_description || ''}`.trim();
    const sanitizedDescription = sanitizeText(fullNarrative);
    const sensitivity = detectSensitiveContent(fullNarrative);

    // Extract techniques and stages from questions if supplied
    const stages = [...(data.fraud_journey_stages || [])];
    if (data.start_description) stages.push('Initial contact');
    if (data.category_questions?.initial_returns === 'Yes') stages.push('Initial profits shown');
    if (data.category_questions?.additional_investment === 'Yes') stages.push('More funds encouraged');
    if (data.category_questions?.withdrawal_blocked === 'Yes') stages.push('Withdrawal blocked');

    const warningSigns = [...(data.warning_signs || [])];
    if (data.category_questions?.urgency === 'Yes') warningSigns.push('Urgency and high pressure');
    if (data.category_questions?.unsolicited === 'Yes') warningSigns.push('Unsolicited direct contact');

    const incidentRecord = {
      id: crypto.randomUUID(),
      public_reference: publicRef,
      session_token: data.session_token || '',
      title: data.title,
      fraud_category: data.fraud_category,
      description: fullNarrative,
      sanitized_description: sanitizedDescription,
      incident_date: data.incident_date || new Date().toISOString().split('T')[0],
      contact_channel: data.contact_channel || data.platform || 'Unknown',
      platform: data.platform,
      payment_method: data.payment_method || 'UPI',
      loss_range: data.loss_range || 'None',
      reported_loss_amount: data.reported_loss_amount || 0,
      fraud_techniques: data.fraud_techniques || [],
      fraud_journey_stages: [...new Set(stages)],
      warning_signs: [...new Set(warningSigns)],
      actions_taken: data.actions_taken || '',
      source_type: 'user_report',
      verification_status: sensitivity.hasSensitiveData ? 'review_needed' : 'screened',
      publication_status: data.consent_to_share ? 'pending_moderation' : 'private',
      is_anonymous: data.is_anonymous !== false,
      consent_to_share: data.consent_to_share !== false,
      flag_reason: sensitivity.hasSensitiveData ? sensitivity.findings.join(', ') : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isLiveSupabase && supabase) {
      try {
        const { error } = await supabase.from('incidents').insert([incidentRecord]);
        if (error) console.error('[Supabase Insert Error]:', error.message);
      } catch (e) {
        console.error('[Supabase Exception]:', e.message);
      }
    }

    // Always maintain local cache for resilient real-time matching
    localIncidents.unshift(incidentRecord);

    // Calculate matches immediately
    const matchesResult = await this.findMatches(incidentRecord);

    // If live Supabase is active, persist matches to incident_matches table
    if (isLiveSupabase && supabase && matchesResult.matches.length > 0) {
      try {
        const matchesToInsert = matchesResult.matches.map(m => ({
          incident_id: incidentRecord.id,
          matched_incident_id: m.uuid || incidentRecord.id,
          similarity_score: m.score,
          matching_features: m.matchingFeatures || [],
          differing_features: m.differingFeatures || [],
        }));
        await supabase.from('incident_matches').insert(matchesToInsert);
      } catch (e) {
        // Log quietly without breaking report response
      }
    }

    return {
      incident: incidentRecord,
      matches: matchesResult,
    };
  }

  static async findMatches(incident) {
    const candidates = localIncidents.filter(c => c.public_reference !== incident.public_reference);

    const scored = candidates.map(candidate => {
      const sim = calculateIncidentSimilarity(incident, candidate, candidates);
      return {
        id: candidate.public_reference,
        uuid: candidate.id,
        score: sim.score,
        category: candidate.fraud_category,
        summary: candidate.sanitized_description,
        stages: candidate.fraud_journey_stages || [],
        outcome: candidate.loss_range !== 'None' ? `${candidate.loss_range} reported loss` : 'No financial loss reported',
        platform: candidate.platform,
        matchingFeatures: sim.matchingFeatures,
        differingFeatures: sim.differingFeatures,
        isEligible: sim.isEligibleMatch,
      };
    });

    const eligible = scored
      .filter(s => s.isEligible)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const highestScore = eligible.length > 0 ? eligible[0].score : (scored.length > 0 ? scored[0].score : 0);
    const topMatch = eligible[0] || scored[0] || null;

    return {
      highest_score: highestScore,
      highest_similarity: highestScore,
      matching_attributes: topMatch ? topMatch.matchingFeatures : [],
      differing_attributes: topMatch ? topMatch.differingFeatures : [],
      matches: eligible.length > 0 ? eligible : scored.slice(0, 3),
    };
  }

  static async getIncidents(query = {}) {
    const { search, category, platform, outcome, limit = 20, session_token } = query;

    let results = [...localIncidents];

    // Filter by privacy: published or owned by session
    results = results.filter(inc => {
      if (inc.publication_status === 'published') return true;
      if (session_token && inc.session_token === session_token) return true;
      return false;
    });

    if (category && category !== 'All categories') {
      results = results.filter(i => i.fraud_category.toLowerCase() === category.toLowerCase());
    }

    if (platform && platform !== 'All platforms') {
      results = results.filter(i => i.platform.toLowerCase() === platform.toLowerCase());
    }

    if (outcome && outcome !== 'Any outcome') {
      if (outcome.includes('loss')) {
        results = results.filter(i => i.loss_range && i.loss_range !== 'None');
      } else if (outcome.includes('No payment')) {
        results = results.filter(i => !i.loss_range || i.loss_range === 'None');
      }
    }

    if (search) {
      const q = search.toLowerCase();
      results = results.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.sanitized_description.toLowerCase().includes(q) ||
        i.fraud_category.toLowerCase().includes(q) ||
        i.platform.toLowerCase().includes(q)
      );
    }

    return results.slice(0, parseInt(limit, 10));
  }

  static async getIncidentByRef(reference, sessionTokenOrTokens) {
    await this.init();

    let incident = localIncidents.find(i => i.public_reference === reference || i.id === reference);

    // If not in memory cache, query live Supabase directly
    if (!incident && isLiveSupabase && supabase) {
      try {
        const { data } = await supabase
          .from('incidents')
          .select('*')
          .or(`public_reference.eq.${reference},id.eq.${reference}`)
          .limit(1)
          .maybeSingle();
        if (data) {
          incident = data;
          localIncidents.unshift(data);
        }
      } catch (err) {
        console.error('[Supabase Lookup Error]:', err.message);
      }
    }

    if (!incident) return null;

    const tokens = Array.isArray(sessionTokenOrTokens)
      ? sessionTokenOrTokens.filter(Boolean)
      : [sessionTokenOrTokens].filter(Boolean);

    // Check authorization: published OR matching any caller token (user.id or x-session-token)
    if (
      incident.publication_status !== 'published' &&
      !tokens.includes(incident.session_token)
    ) {
      return { restricted: true, public_reference: incident.public_reference };
    }

    return incident;
  }

  // init() is called by methods that need the cache to be ready.
  // The module-level IIFE already populates localIncidents, so this is a no-op guard.
  static async init() {
    // No-op: localIncidents is populated at module load time.
    // Retained so callers that await this.init() work safely.
    return;
  }

  static auditLogs = [];

  static surgeAlerts = [
    {
      id: 'alt-1',
      title: 'Fake TRAI / Courier "Digital Arrest" Call Surge',
      category: 'Identity Theft',
      severity: 'high',
      message: 'Scammers impersonating TRAI or Mumbai Police over video calls are demanding immediate verification transfers. Police never conduct arrests or demand money over video call.',
      region: 'Pan-India',
      active: true,
      created_at: new Date().toISOString(),
    },
  ];

  static recordAudit(actor, action, targetRef, details = '') {
    this.auditLogs.unshift({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor: actor || 'admin',
      action,
      targetRef,
      details,
      timestamp: new Date().toISOString(),
    });
    if (this.auditLogs.length > 200) {
      this.auditLogs = this.auditLogs.slice(0, 200);
    }
  }

  static async getAdminQueue() {
    await this.init();
    return [...localIncidents]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(inc => ({
        id: inc.public_reference,
        uuid: inc.id,
        title: inc.title,
        category: inc.fraud_category,
        platform: inc.platform,
        loss_range: inc.loss_range || 'None',
        incident_date: inc.incident_date,
        description: inc.description || inc.sanitized_description,
        sanitized_description: inc.sanitized_description,
        source_type: inc.source_type || 'synthetic_seed',
        verification_status: inc.verification_status || 'screened',
        publication_status: inc.publication_status || 'published',
        flags: inc.flag_reason || (inc.verification_status === 'review_needed' ? 'Sensitive text detected' : 'Standard review'),
        redactionStatus: inc.verification_status === 'review_needed' ? 'Review needed' : 'Screened',
        publicationStatus:
          inc.publication_status === 'published'
            ? 'Public'
            : inc.publication_status === 'pending_moderation'
            ? 'Pending'
            : inc.publication_status === 'rejected'
            ? 'Rejected'
            : 'Hidden',
        created_at: inc.created_at,
      }));
  }

  static async updateModeration(reference, updates, actorEmail) {
    await this.init();
    const incident = localIncidents.find(i => i.public_reference === reference || i.id === reference);
    if (!incident) return null;

    const changed = [];
    if (updates.publication_status) {
      incident.publication_status = updates.publication_status;
      changed.push(`visibility=${updates.publication_status}`);
    }
    if (updates.verification_status) {
      incident.verification_status = updates.verification_status;
      changed.push(`verification=${updates.verification_status}`);
    }
    if (typeof updates.sanitized_description === 'string' && updates.sanitized_description.trim()) {
      incident.sanitized_description = sanitizeText(updates.sanitized_description.trim());
      changed.push('text_redacted');
    }
    if (updates.publication_status === 'published' && updates.verification_status === 'screened') {
      incident.flag_reason = 'Approved by moderator';
    }
    incident.updated_at = new Date().toISOString();

    if (isLiveSupabase && supabase) {
      try {
        await supabase
          .from('incidents')
          .update({
            publication_status: incident.publication_status,
            verification_status: incident.verification_status,
            sanitized_description: incident.sanitized_description,
            flag_reason: incident.flag_reason,
            updated_at: incident.updated_at,
          })
          .eq('public_reference', incident.public_reference);
      } catch (err) {
        console.error('[Supabase Update Error]:', err.message);
      }
    }

    this.recordAudit(actorEmail, 'UPDATE_MODERATION', incident.public_reference, changed.join(', '));
    return incident;
  }

  static async deleteIncident(reference, actorEmail) {
    await this.init();
    const index = localIncidents.findIndex(i => i.public_reference === reference || i.id === reference);
    if (index === -1) return null;

    const [removed] = localIncidents.splice(index, 1);

    if (isLiveSupabase && supabase) {
      try {
        await supabase
          .from('incidents')
          .delete()
          .eq('public_reference', removed.public_reference);
      } catch (err) {
        console.error('[Supabase Delete Error]:', err.message);
      }
    }

    this.recordAudit(actorEmail, 'DELETE_INCIDENT', removed.public_reference, removed.title);
    return removed;
  }

  static getAuditLog() {
    return this.auditLogs;
  }

  static getAlerts() {
    return this.surgeAlerts.filter(a => a.active);
  }

  static createAlert(data, actorEmail) {
    const alert = {
      id: `alt-${Date.now()}`,
      title: data.title,
      category: data.category || 'General Fraud',
      severity: data.severity || 'high',
      message: data.message,
      region: data.region || 'Pan-India',
      active: true,
      created_at: new Date().toISOString(),
    };
    this.surgeAlerts.unshift(alert);
    this.recordAudit(actorEmail, 'PUBLISH_ALERT', alert.id, alert.title);
    return alert;
  }

  static deleteAlert(alertId, actorEmail) {
    const idx = this.surgeAlerts.findIndex(a => a.id === alertId);
    if (idx === -1) return null;
    const [removed] = this.surgeAlerts.splice(idx, 1);
    this.recordAudit(actorEmail, 'REMOVE_ALERT', removed.id, removed.title);
    return removed;
  }

  static async exportAnonymizedIncidents() {
    await this.init();
    return localIncidents.map(inc => ({
      public_reference: inc.public_reference,
      fraud_category: inc.fraud_category,
      platform: inc.platform,
      incident_date: inc.incident_date,
      loss_range: inc.loss_range,
      publication_status: inc.publication_status,
      verification_status: inc.verification_status,
      sanitized_description: inc.sanitized_description,
      created_at: inc.created_at,
    }));
  }
}
