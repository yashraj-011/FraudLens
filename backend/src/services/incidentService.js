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

      // Hydrate audit_logs, surge_alerts, and unlocked_reports if tables exist
      const [audRes, alertRes, unlockRes] = await Promise.allSettled([
        supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200),
        supabase.from('surge_alerts').select('*').eq('active', true).order('created_at', { ascending: false }),
        supabase.from('unlocked_reports').select('user_token, target_reference'),
      ]);
      if (audRes.status === 'fulfilled' && !audRes.value.error && audRes.value.data?.length) {
        IncidentService.auditLogs = audRes.value.data.map(a => ({
          id: a.id,
          actor: a.actor,
          action: a.action,
          targetRef: a.target_ref,
          details: a.details,
          timestamp: a.created_at,
        }));
      }
      if (alertRes.status === 'fulfilled' && !alertRes.value.error && alertRes.value.data?.length) {
        IncidentService.surgeAlerts = alertRes.value.data;
      }
      if (unlockRes.status === 'fulfilled' && !unlockRes.value.error && unlockRes.value.data?.length) {
        for (const row of unlockRes.value.data) {
          if (!IncidentService.unlockedReports.has(row.user_token)) {
            IncidentService.unlockedReports.set(row.user_token, new Set());
          }
          IncidentService.unlockedReports.get(row.user_token).add(row.target_reference);
        }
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
    const stageText = [data.start_description, data.progression_description, data.conclusion_description]
      .map((s) => (s || '').trim())
      .filter(Boolean)
      .join(' ');
    const baseDesc = (data.description || '').trim();
    const fullNarrative = baseDesc
      ? (stageText && !baseDesc.includes(stageText) ? `${baseDesc} ${stageText}` : baseDesc)
      : [data.title, stageText].filter(Boolean).join('. ').trim();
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
      city: data.city ? String(data.city).trim().slice(0, 100) : null,
      state: data.state ? String(data.state).trim().slice(0, 100) : null,
      locality: data.locality ? String(data.locality).trim().slice(0, 150) : null,
      latitude: Number.isFinite(Number(data.latitude))
        ? Number((Number(data.latitude) + (Math.random() - 0.5) * 0.0045).toFixed(5))
        : null,
      longitude: Number.isFinite(Number(data.longitude))
        ? Number((Number(data.longitude) + (Math.random() - 0.5) * 0.0045).toFixed(5))
        : null,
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
        if (error) {
          if (
            error.message &&
            (error.message.includes('city') ||
              error.message.includes('state') ||
              error.message.includes('locality') ||
              error.message.includes('latitude'))
          ) {
            const { city, state, locality, latitude, longitude, ...fallbackRecord } = incidentRecord;
            const retry = await supabase.from('incidents').insert([fallbackRecord]);
            if (retry.error) console.error('[Supabase Insert Error]:', retry.error.message);
          } else {
            console.error('[Supabase Insert Error]:', error.message);
          }
        }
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

  static unlockedReports = new Map();

  static isReportUnlocked(callerTokens, targetRef) {
    const tokens = Array.isArray(callerTokens) ? callerTokens.filter(Boolean) : [callerTokens].filter(Boolean);
    for (const t of tokens) {
      if (this.unlockedReports.get(t)?.has(targetRef)) return true;
    }
    return false;
  }

  static unlockReport(callerTokens, targetRefOrRefs, paymentInfo = {}) {
    const tokens = Array.isArray(callerTokens) ? callerTokens.filter(Boolean) : [callerTokens].filter(Boolean);
    const refs = Array.isArray(targetRefOrRefs) ? targetRefOrRefs.filter(Boolean) : [targetRefOrRefs].filter(Boolean);
    const key = tokens[0] || 'guest';
    if (!this.unlockedReports.has(key)) {
      this.unlockedReports.set(key, new Set());
    }
    const set = this.unlockedReports.get(key);
    for (const ref of refs) {
      set.add(ref);
      if (isLiveSupabase && supabase) {
        supabase
          .from('unlocked_reports')
          .insert([{
            user_token: key,
            target_reference: ref,
            payment_id: paymentInfo.razorpay_payment_id || paymentInfo.razorpay_order_id || 'demo',
            amount: paymentInfo.amount || 4900,
            unlocked_at: new Date().toISOString(),
          }])
          .then(() => {})
          .catch(() => {});
      }
    }
    return true;
  }

  static async findMatches(incident, callerTokens = []) {
    const candidates = localIncidents.filter(c => c.public_reference !== incident.public_reference);

    const scored = candidates.map(candidate => {
      const sim = calculateIncidentSimilarity(incident, candidate, candidates);
      const unlocked = this.isReportUnlocked(callerTokens, candidate.public_reference);
      const fullSummary = candidate.sanitized_description || '';
      const fullStages = candidate.fraud_journey_stages || [];
      const fullOutcome = candidate.loss_range !== 'None' ? `${candidate.loss_range} reported loss` : 'No financial loss reported';

      return {
        id: candidate.public_reference,
        uuid: candidate.id,
        score: sim.score,
        category: candidate.fraud_category,
        summary: unlocked
          ? fullSummary
          : `${fullSummary.slice(0, 110).trim()}${fullSummary.length > 110 ? '...' : ''}`,
        stages: unlocked ? fullStages : fullStages.slice(0, 2),
        outcome: unlocked ? fullOutcome : 'Locked — Unlock full report to view outcome',
        platform: candidate.platform,
        matchingFeatures: sim.matchingFeatures,
        differingFeatures: sim.differingFeatures,
        isEligible: sim.isEligibleMatch,
        isLocked: !unlocked,
      };
    });

    const eligible = scored
      .filter(s => s.isEligible)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const reasonableFallback = scored
      .filter(s => s.score >= 15)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const finalMatches = eligible.length > 0 ? eligible : reasonableFallback;
    const highestScore = finalMatches.length > 0 ? finalMatches[0].score : 0;
    const topMatch = finalMatches[0] || null;

    return {
      highest_score: highestScore,
      highest_similarity: highestScore,
      matching_attributes: topMatch ? topMatch.matchingFeatures : [],
      differing_attributes: topMatch ? topMatch.differingFeatures : [],
      matches: finalMatches,
    };
  }

  static async getAllForStats() {
    await this.init();
    return [...localIncidents];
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
    const entry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor: actor || 'admin',
      action,
      targetRef,
      details,
      timestamp: new Date().toISOString(),
    };
    this.auditLogs.unshift(entry);
    if (this.auditLogs.length > 200) {
      this.auditLogs = this.auditLogs.slice(0, 200);
    }
    if (isLiveSupabase && supabase) {
      supabase
        .from('audit_logs')
        .insert([{
          id: entry.id,
          actor: entry.actor,
          action: entry.action,
          target_ref: entry.targetRef,
          details: entry.details,
          created_at: entry.timestamp,
        }])
        .then(() => {})
        .catch(() => {});
    }
  }

  static async syncFromSupabase() {
    if (!isLiveSupabase || !supabase) return;
    try {
      const { data, error } = await supabase
        .from('incidents')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);
      if (!error && Array.isArray(data) && data.length > 0) {
        const dbRefs = new Set(data.map((d) => d.public_reference));
        localIncidents = [...data, ...localIncidents.filter((l) => !dbRefs.has(l.public_reference))];
      }
    } catch {
      // Keep local cache if Supabase query fails
    }
  }

  static async getAdminQueue() {
    await this.init();
    await this.syncFromSupabase();
    return [...localIncidents]
      .sort((a, b) => {
        // Put awaiting-review / user-submitted reports at the top, then newest first
        const aPending = a.publication_status !== 'published' || a.verification_status === 'review_needed' ? 1 : 0;
        const bPending = b.publication_status !== 'published' || b.verification_status === 'review_needed' ? 1 : 0;
        if (aPending !== bPending) return bPending - aPending;
        return new Date(b.created_at) - new Date(a.created_at);
      })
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
    if (isLiveSupabase && supabase) {
      supabase.from('surge_alerts').insert([alert]).then(() => {}).catch(() => {});
    }
    this.recordAudit(actorEmail, 'PUBLISH_ALERT', alert.id, alert.title);
    return alert;
  }

  static deleteAlert(alertId, actorEmail) {
    const idx = this.surgeAlerts.findIndex(a => a.id === alertId);
    if (idx === -1) return null;
    const [removed] = this.surgeAlerts.splice(idx, 1);
    if (isLiveSupabase && supabase) {
      supabase.from('surge_alerts').delete().eq('id', removed.id).then(() => {}).catch(() => {});
    }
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

  static matchFeedback = [];

  static async recordMatchFeedback(reference, feedback, sessionToken) {
    const entry = {
      id: `fb-${Date.now()}`,
      public_reference: reference,
      session_token: sessionToken || 'anonymous',
      helpful: feedback.helpful !== false,
      comment: feedback.comment || '',
      created_at: new Date().toISOString(),
    };
    this.matchFeedback.unshift(entry);
    if (isLiveSupabase && supabase) {
      try {
        await supabase.from('match_feedback').insert([entry]);
      } catch {
        // Ignore if match_feedback table is not provisioned
      }
    }
    return entry;
  }

  static async checkIdentifier(rawQuery) {
    await this.init();
    const q = (rawQuery || '').trim();
    if (!q || q.length < 3) {
      return {
        query: q,
        identifierType: 'Unknown',
        matchCount: 0,
        riskLevel: 'None',
        categories: [],
        platforms: [],
        recentMatches: [],
      };
    }

    const qLower = q.toLowerCase();
    const digitsOnly = q.replace(/\D/g, '');
    const isPhone = digitsOnly.length >= 7 && /^[\d\s+\-()]+$/.test(q);
    const isUpi = /^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(q);
    const isUrl = /^https?:\/\//i.test(q) || /\.[a-z]{2,}(\/|$)/i.test(qLower);

    const identifierType = isUpi
      ? 'UPI ID / Handle'
      : isPhone
      ? 'Phone Number'
      : isUrl
      ? 'URL / Domain'
      : 'Handle / Keyword';

    const matched = localIncidents.filter((inc) => {
      const haystack = [
        inc.title,
        inc.description,
        inc.sanitized_description,
        inc.platform,
        inc.contact_channel,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (haystack.includes(qLower)) return true;
      if (isPhone && digitsOnly.length >= 7) {
        const haystackDigits = haystack.replace(/\D/g, '');
        if (haystackDigits.includes(digitsOnly)) return true;
      }
      return false;
    });

    const matchCount = matched.length;
    const riskLevel = matchCount >= 3 ? 'High' : matchCount >= 1 ? 'Medium' : 'None';
    const categories = [...new Set(matched.map((m) => m.fraud_category).filter(Boolean))];
    const platforms = [...new Set(matched.map((m) => m.platform).filter(Boolean))];

    const recentMatches = matched.slice(0, 6).map((m) => ({
      public_reference: m.public_reference,
      fraud_category: m.fraud_category,
      platform: m.platform,
      incident_date: m.incident_date,
      loss_range: m.loss_range || 'None',
      title: m.title,
    }));

    return {
      query: q,
      identifierType,
      matchCount,
      riskLevel,
      categories,
      platforms,
      recentMatches,
    };
  }
}
