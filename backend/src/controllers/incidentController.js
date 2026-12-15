import crypto from 'crypto';
import { IncidentService } from '../services/incidentService.js';
import { createIncidentSchema, feedbackSchema } from '../validators/incidentValidator.js';
import { isAdminUser } from '../middleware/authMiddleware.js';
import { config } from '../config/env.js';

export class IncidentController {
  static async createIncident(req, res, next) {
    try {
      const validatedData = createIncidentSchema.parse(req.body);
      if (req.user?.id && !validatedData.session_token) {
        validatedData.session_token = req.user.id;
      }
      const result = await IncidentService.createIncident(validatedData);

      res.status(201).json({
        success: true,
        data: {
          public_reference: result.incident.public_reference,
          id: result.incident.id,
          title: result.incident.title,
          fraud_category: result.incident.fraud_category,
          incident_date: result.incident.incident_date,
          platform: result.incident.platform,
          loss_range: result.incident.loss_range,
          sanitized_description: result.incident.sanitized_description,
          start_description: result.incident.start_description,
          progression_description: result.incident.progression_description,
          conclusion_description: result.incident.conclusion_description,
          actions_taken: result.incident.actions_taken,
          highest_similarity: result.matches.highest_similarity,
          matches_count: result.matches.matches.length,
          matches: result.matches.matches,
          matching_attributes: result.matches.matching_attributes,
          differing_attributes: result.matches.differing_attributes,
          created_at: result.incident.created_at,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getIncidents(req, res, next) {
    try {
      const incidents = await IncidentService.getIncidents({
        search: req.query.search,
        category: req.query.category,
        platform: req.query.platform,
        outcome: req.query.outcome,
        limit: req.query.limit,
        session_token: req.user?.id || req.query.session_token || req.headers['x-session-token'],
      });

      res.json({
        success: true,
        count: incidents.length,
        data: incidents,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getIncidentById(req, res, next) {
    try {
      const callerTokens = [
        req.user?.id,
        req.query.session_token,
        req.headers['x-session-token'],
      ].filter(Boolean);
      const incident = await IncidentService.getIncidentByRef(req.params.id, callerTokens);

      if (!incident) {
        return res.status(404).json({ success: false, error: 'Incident not found' });
      }

      if (incident.restricted) {
        return res.status(403).json({
          success: false,
          error: 'Access restricted: This incident report is private and can only be viewed by its submitter.',
        });
      }

      res.json({ success: true, data: incident });
    } catch (error) {
      next(error);
    }
  }

  static async getMatches(req, res, next) {
    try {
      const callerTokens = [
        req.user?.id,
        req.query.session_token,
        req.headers['x-session-token'],
      ].filter(Boolean);
      const incident = await IncidentService.getIncidentByRef(req.params.id, callerTokens);

      if (!incident) {
        return res.status(404).json({ success: false, error: 'Incident not found' });
      }

      if (incident.restricted) {
        return res.status(403).json({
          success: false,
          error: 'Access restricted: Matches for a private report can only be viewed by its submitter.',
        });
      }

      const matchesResult = await IncidentService.findMatches(incident, callerTokens);

      res.json({
        success: true,
        data: {
          public_reference: incident.public_reference,
          category: incident.fraud_category,
          title: incident.title,
          summary: incident.sanitized_description,
          ...matchesResult,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async submitFeedback(req, res, next) {
    try {
      const validated = feedbackSchema.parse(req.body);
      const saved = await IncidentService.recordMatchFeedback(
        req.params.id,
        validated,
        req.user?.id || req.headers['x-session-token']
      );
      res.json({
        success: true,
        data: saved,
        message: 'Feedback received. Thank you for contributing to fraud pattern accuracy.',
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAdminMe(req, res) {
    res.json({
      success: true,
      data: {
        isAdmin: isAdminUser(req.user),
        email: req.user?.email || null,
      },
    });
  }

  static async getAdminQueue(req, res, next) {
    try {
      const queue = await IncidentService.getAdminQueue();
      res.json({ success: true, count: queue.length, data: queue });
    } catch (error) {
      next(error);
    }
  }

  static async updateModeration(req, res, next) {
    try {
      const { publication_status, verification_status, sanitized_description } = req.body;
      const updated = await IncidentService.updateModeration(
        req.params.id,
        {
          publication_status,
          verification_status,
          sanitized_description,
        },
        req.user?.email
      );
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Incident not found' });
      }
      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }

  static async deleteIncident(req, res, next) {
    try {
      const removed = await IncidentService.deleteIncident(req.params.id, req.user?.email);
      if (!removed) {
        return res.status(404).json({ success: false, error: 'Incident not found' });
      }
      res.json({ success: true, message: `Incident ${removed.public_reference} deleted.` });
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLog(req, res) {
    res.json({ success: true, data: IncidentService.getAuditLog() });
  }

  static async exportIncidents(req, res, next) {
    try {
      const rows = await IncidentService.exportAnonymizedIncidents();
      const format = (req.query.format || 'json').toLowerCase();

      if (format === 'csv') {
        const headers = ['public_reference', 'fraud_category', 'platform', 'incident_date', 'loss_range', 'publication_status', 'verification_status', 'sanitized_description', 'created_at'];
        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const csv = [
          headers.join(','),
          ...rows.map((r) => headers.map((h) => escapeCsv(r[h])).join(',')),
        ].join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="fraudlens_anonymized_incidents.csv"');
        return res.send(csv);
      }

      res.json({ success: true, count: rows.length, data: rows });
    } catch (error) {
      next(error);
    }
  }

  static async getAlerts(req, res) {
    res.json({ success: true, data: IncidentService.getAlerts() });
  }

  static async createAlert(req, res) {
    const { title, category, severity, message, region } = req.body;
    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({ success: false, error: 'Alert title and message are required.' });
    }
    const alert = IncidentService.createAlert(
      { title: title.trim(), category, severity, message: message.trim(), region },
      req.user?.email
    );
    res.status(201).json({ success: true, data: alert });
  }

  static async deleteAlert(req, res) {
    const removed = IncidentService.deleteAlert(req.params.id, req.user?.email);
    if (!removed) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }
    res.json({ success: true, data: removed });
  }

  static async checkIdentifier(req, res, next) {
    try {
      const q = (req.query.q || '').trim();
      if (!q || q.length < 3) {
        return res.status(400).json({
          success: false,
          error: 'Please enter at least 3 characters (UPI ID, phone number, URL, or handle).',
        });
      }
      const result = await IncidentService.checkIdentifier(q);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async createUnlockOrder(req, res, next) {
    try {
      const { target_reference, target_references } = req.body;
      const refs = Array.isArray(target_references) && target_references.length > 0
        ? target_references
        : target_reference
        ? [target_reference]
        : [];
      if (refs.length === 0) {
        return res.status(400).json({ success: false, error: 'target_reference is required.' });
      }
      const isBundle = refs.length > 1;
      const amount = isBundle ? 9900 : 4900; // ₹99 bundle or ₹49 single
      const currency = 'INR';

      if (config.razorpayKeyId && config.razorpayKeySecret) {
        const auth = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${auth}`,
          },
          body: JSON.stringify({
            amount,
            currency,
            receipt: `unlock_${target_reference}_${Date.now()}`.slice(0, 40),
          }),
        });
        const order = await rzpRes.json();
        if (!rzpRes.ok) {
          return res.status(502).json({ success: false, error: order?.error?.description || 'Razorpay order failed.' });
        }
        return res.json({
          success: true,
          data: {
            mode: 'razorpay',
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: config.razorpayKeyId,
            target_reference,
          },
        });
      }

      return res.json({
        success: true,
        data: {
          mode: 'demo',
          orderId: `order_demo_${Date.now()}`,
          amount,
          currency,
          keyId: null,
          target_reference,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async verifyUnlockPayment(req, res, next) {
    try {
      const { target_reference, target_references, razorpay_order_id, razorpay_payment_id, razorpay_signature, mode } = req.body;
      const refs = Array.isArray(target_references) && target_references.length > 0
        ? target_references
        : target_reference
        ? [target_reference]
        : [];
      if (refs.length === 0) {
        return res.status(400).json({ success: false, error: 'target_reference is required.' });
      }

      if (mode === 'razorpay' && config.razorpayKeySecret) {
        const expected = crypto
          .createHmac('sha256', config.razorpayKeySecret)
          .update(`${razorpay_order_id}|${razorpay_payment_id}`)
          .digest('hex');
        if (expected !== razorpay_signature) {
          return res.status(400).json({ success: false, error: 'Invalid payment signature.' });
        }
      }

      const callerTokens = [req.user?.id, req.headers['x-session-token']].filter(Boolean);
      IncidentService.unlockReport(callerTokens, refs, {
        razorpay_order_id,
        razorpay_payment_id,
        amount: refs.length > 1 ? 9900 : 4900,
      });

      return res.json({
        success: true,
        data: { unlocked: true, target_references: refs },
      });
    } catch (error) {
      next(error);
    }
  }
}

