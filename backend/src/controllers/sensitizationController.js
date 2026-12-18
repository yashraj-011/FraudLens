import { SensitizationService } from '../services/sensitizationService.js';

export class SensitizationController {
  static getTracks(req, res) {
    const data = SensitizationService.getTracksAndLessons(req.query.lang);
    res.json({ success: true, data });
  }

  static getLesson(req, res) {
    const lesson = SensitizationService.getLessonById(req.params.id, req.query.lang);
    if (!lesson) {
      return res.status(404).json({ success: false, error: 'Lesson not found' });
    }
    res.json({ success: true, data: lesson });
  }

  static async getProgress(req, res, next) {
    try {
      const userId = req.user?.id || req.headers['x-session-token'] || 'guest';
      const progress = await SensitizationService.getUserProgress(userId);
      res.json({ success: true, data: progress });
    } catch (error) {
      next(error);
    }
  }

  static async saveProgress(req, res, next) {
    try {
      const { lesson_id, score } = req.body;
      if (!lesson_id) {
        return res.status(400).json({ success: false, error: 'lesson_id is required' });
      }
      if (!SensitizationService.getLessonById(lesson_id)) {
        return res.status(404).json({ success: false, error: 'Lesson not found' });
      }
      const safeScore = Math.min(100, Math.max(0, Math.round(Number(score) || 0)));
      const userId = req.user?.id || req.headers['x-session-token'] || 'guest';
      const saved = await SensitizationService.saveProgress(userId, lesson_id, safeScore);
      res.json({ success: true, data: saved });
    } catch (error) {
      next(error);
    }
  }

  static async getChecklist(req, res, next) {
    try {
      const userId = req.user?.id || req.headers['x-session-token'] || 'guest';
      const checked = await SensitizationService.getChecklist(userId);
      res.json({ success: true, data: checked });
    } catch (error) {
      next(error);
    }
  }

  static async saveChecklistItem(req, res, next) {
    try {
      const { item_id, checked } = req.body;
      if (!item_id) {
        return res.status(400).json({ success: false, error: 'item_id is required' });
      }
      const userId = req.user?.id || req.headers['x-session-token'] || 'guest';
      const saved = await SensitizationService.setChecklistItem(userId, item_id, Boolean(checked));
      if (!saved) {
        return res.status(404).json({ success: false, error: 'Checklist item not found' });
      }
      res.json({ success: true, data: saved });
    } catch (error) {
      next(error);
    }
  }

  static async getAdminOverview(req, res, next) {
    try {
      const data = await SensitizationService.getAdminOverview();
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  static createAdminLesson(req, res) {
    const { title, content } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ success: false, error: 'Lesson title and content are required.' });
    }
    const lesson = SensitizationService.createLesson(req.body);
    res.status(201).json({ success: true, data: lesson });
  }

  static updateAdminLesson(req, res) {
    const updated = SensitizationService.updateLessonStatus(req.params.id, req.body.status);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Lesson not found.' });
    }
    res.json({ success: true, data: updated });
  }
}
