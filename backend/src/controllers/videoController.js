import { VideoService } from '../services/videoService.js';

export class VideoController {
  static async getTrending(req, res, next) {
    try {
      const category = (req.query.category || '').trim();
      const data = await VideoService.getTrendingVideos(category);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  static async addAdminVideo(req, res, next) {
    try {
      const { title, youtube_url, category, channel_name, description } = req.body;
      if (!title?.trim() || !youtube_url?.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Video title and YouTube URL are required.',
        });
      }
      const video = await VideoService.addPinnedVideo(
        { title, youtube_url, category, channel_name, description },
        req.user?.email
      );
      res.status(201).json({ success: true, data: video });
    } catch (error) {
      if (error.statusCode === 400) {
        return res.status(400).json({ success: false, error: error.message });
      }
      next(error);
    }
  }

  static async deleteAdminVideo(req, res, next) {
    try {
      const removed = await VideoService.deletePinnedVideo(req.params.id);
      if (!removed) {
        return res.status(404).json({ success: false, error: 'Video not found.' });
      }
      res.json({ success: true, data: removed });
    } catch (error) {
      next(error);
    }
  }
}
