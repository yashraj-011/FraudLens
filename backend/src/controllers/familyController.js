import { FamilyService } from '../services/familyService.js';

function getCallerTokens(req) {
  return [req.user?.id, req.headers['x-session-token']].filter(Boolean);
}

export class FamilyController {
  static getCatalogs(req, res) {
    res.json({ success: true, data: FamilyService.getCatalogs() });
  }

  static async getMyCircles(req, res, next) {
    try {
      await FamilyService.syncFromSupabase();
      const tokens = getCallerTokens(req);
      const circles = FamilyService.getUserCircles(tokens, req.user?.email || '');
      res.json({ success: true, data: circles });
    } catch (error) {
      next(error);
    }
  }

  static async createCircle(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const callerToken = tokens[0];
      const { name, ownerName, ownerEmail, relation, city } = req.body;
      const result = await FamilyService.createCircle({
        name,
        ownerName: ownerName || req.user?.user_metadata?.full_name || req.user?.email?.split('@')[0],
        ownerEmail: ownerEmail || req.user?.email || '',
        relation,
        city,
        callerToken,
      });
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async joinCircle(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const callerToken = tokens[0];
      const result = await FamilyService.joinCircle({
        ...req.body,
        callerToken,
      });
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async getDashboard(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const data = await FamilyService.getCircleDashboard(req.params.circleId, tokens, req.user?.email || '');
      res.json({ success: true, data });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async addMember(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const member = await FamilyService.addManagedMember(req.params.circleId, tokens, req.body);
      res.status(201).json({ success: true, data: member });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async updateCircle(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const circle = await FamilyService.updateCircle(req.params.circleId, tokens, req.body);
      res.json({ success: true, data: circle });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async deleteCircle(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const removed = await FamilyService.deleteCircle(req.params.circleId, tokens);
      res.json({ success: true, data: removed });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async updateMember(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const member = await FamilyService.updateMember(
        req.params.circleId,
        req.params.memberId,
        tokens,
        req.body
      );
      res.json({ success: true, data: member });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async updateConsent(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const member = await FamilyService.updateMemberConsent(
        req.params.circleId,
        req.params.memberId,
        tokens,
        req.body
      );
      res.json({ success: true, data: member });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async removeMember(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const removed = await FamilyService.removeOrLeaveMember(
        req.params.circleId,
        req.params.memberId,
        tokens
      );
      res.json({ success: true, data: removed });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async createTriage(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const item = await FamilyService.createTriageRequest(req.params.circleId, tokens, req.body);
      res.status(201).json({ success: true, data: item });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async resolveTriage(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const item = await FamilyService.resolveTriageRequest(
        req.params.circleId,
        req.params.requestId,
        tokens,
        req.body
      );
      res.json({ success: true, data: item });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }

  static async toggleChecklist(req, res, next) {
    try {
      const tokens = getCallerTokens(req);
      const { member_id, item_id, completed } = req.body;
      const item = await FamilyService.toggleChecklistItem(
        req.params.circleId,
        member_id,
        item_id,
        completed,
        tokens
      );
      res.json({ success: true, data: item });
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ success: false, error: error.message });
      next(error);
    }
  }
}
