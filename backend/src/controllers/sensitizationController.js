import { SensitizationService } from '../services/sensitizationService.js';

export class SensitizationController {
  static getTracks(req, res) {
    const data = SensitizationService.getTracksAndLessons();
    res.json({ success: true, data });
  }

  static getLesson(req, res) {
    const lesson = SensitizationService.getLessonById(req.params.id);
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
      const userId = req.user?.id || req.headers['x-session-token'] || 'guest';
      const saved = await SensitizationService.saveProgress(userId, lesson_id, score);
      res.json({ success: true, data: saved });
    } catch (error) {
      next(error);
    }
  }
}
