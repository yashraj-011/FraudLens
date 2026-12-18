import { supabase, isLiveSupabase } from '../config/supabase.js';
import { config } from '../config/env.js';

const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

let pinnedVideos = [];
const youtubeCacheByQuery = new Map();

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

// Hydrate admin-pinned videos from Supabase on startup
if (isLiveSupabase && supabase) {
  (async () => {
    try {
      const { data, error } = await supabase
        .from('trending_videos')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        pinnedVideos = data;
      }
    } catch {
      // Table may not exist yet; memory store remains active
    }
  })();
}

/**
 * Extract an 11-character YouTube video ID from standard watch, short, shorts, or embed URLs.
 */
export function extractYouTubeId(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;

  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = url.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function buildThumbnail(youtubeId) {
  return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
}

const FRAUD_TITLE_KEYWORDS = [
  'scam', 'fraud', 'cyber', 'phishing', 'upi', 'otp', 'kyc', 'digital arrest',
  'blackmail', 'sextortion', 'ponzi', 'fake', 'hack', 'impersonat', 'extortion',
  'rbi', 'sebi', 'police', '1930', 'cybercrime', 'alert', 'warning',
  'धोखाधड़ी', 'स्कैम', 'ठगी', 'साइबर', 'सायबर', 'फसवणूक',
];

const BLOCKED_KEYWORDS = [
  'prank', 'comedy', 'funny', 'dance', 'song', 'music', 'vlog', 'diwali',
  'दीपावली', 'holi', 'status', 'meme', 'movie', 'trailer', 'serial', 'roast',
  'challenge', 'unboxing', 'minecraft', 'pubg', 'bgmi', 'free fire', '#shorts',
];

const TRUSTED_CHANNELS = [
  'cyber dost', 'rbi', 'pib', 'cert-in', 'hindustan times', 'ndtv', 'india today',
  'aaj tak', 'abp', 'zee news', 'moneycontrol', 'lallantop', 'dd news',
  'times now', 'cnbc', 'wion', 'the hindu', 'indian express', 'bbc', 'mint',
  'labour law advisor', 'finology', 'police', 'cyber cell',
];

export function isRelevantFraudVideo({ title = '', description = '', channel_name = '' }) {
  const titleLower = String(title).toLowerCase();
  const combined = `${titleLower} ${String(description).toLowerCase()} ${String(channel_name).toLowerCase()}`;

  if (BLOCKED_KEYWORDS.some((bad) => combined.includes(bad))) {
    return false;
  }

  return FRAUD_TITLE_KEYWORDS.some((kw) => titleLower.includes(kw));
}

function getChannelTrustScore(channelName = '') {
  const lower = String(channelName).toLowerCase();
  return TRUSTED_CHANNELS.some((ch) => lower.includes(ch)) ? 2 : 0;
}

export class VideoService {
  static async fetchYouTubeTrending(category = '') {
    if (!config.youtubeApiKey) return [];

    const query = category && category !== 'All'
      ? `"${category}" cyber fraud awareness India`
      : 'cyber fraud scam alert India "digital arrest" OR "UPI scam" OR "cybercrime"';

    const now = Date.now();
    const cached = youtubeCacheByQuery.get(query);
    if (cached && cached.items.length > 0 && now - cached.fetchedAt < CACHE_TTL_MS) {
      return cached.items;
    }

    try {
      const publishedAfter = new Date(now - 120 * 24 * 60 * 60 * 1000).toISOString();
      const params = new URLSearchParams({
        part: 'snippet',
        type: 'video',
        videoDuration: 'medium', // 4–20 min explainers & news reports (filters out spam Shorts)
        order: 'relevance',
        regionCode: 'IN',
        relevanceLanguage: 'en',
        safeSearch: 'strict',
        maxResults: '15',
        publishedAfter,
        q: query,
        key: config.youtubeApiKey,
      });

      const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`);
      if (!res.ok) return cached?.items || [];
      const json = await res.json();

      const seenChannels = new Set();
      const items = (json.items || [])
        .filter((it) => it?.id?.videoId)
        .map((it) => ({
          id: `yt-${it.id.videoId}`,
          youtube_id: it.id.videoId,
          youtube_url: `https://www.youtube.com/watch?v=${it.id.videoId}`,
          thumbnail: it.snippet?.thumbnails?.high?.url || buildThumbnail(it.id.videoId),
          title: decodeHtmlEntities(it.snippet?.title || ''),
          channel_name: decodeHtmlEntities(it.snippet?.channelTitle || 'YouTube'),
          description: decodeHtmlEntities(it.snippet?.description || ''),
          category: category && category !== 'All' ? category : 'Trending Cyber Fraud',
          source: 'youtube',
          published_at: it.snippet?.publishedAt || null,
        }))
        .filter((item) => isRelevantFraudVideo(item))
        .sort((a, b) => getChannelTrustScore(b.channel_name) - getChannelTrustScore(a.channel_name))
        .filter((item) => {
          // Allow at most 1 video per channel so one spammy channel can't flood the grid
          const chKey = item.channel_name.toLowerCase();
          if (seenChannels.has(chKey)) return false;
          seenChannels.add(chKey);
          return true;
        })
        .slice(0, 6);

      youtubeCacheByQuery.set(query, { fetchedAt: now, items });
      return items;
    } catch {
      return cached?.items || [];
    }
  }

  static async getTrendingVideos(category = '') {
    const filteredPinned = pinnedVideos
      .filter((v) => !category || category === 'All' || v.category?.toLowerCase() === category.toLowerCase())
      .map((v) => ({
        ...v,
        thumbnail: buildThumbnail(v.youtube_id),
        source: 'admin_pinned',
      }));

    const ytItems = await this.fetchYouTubeTrending(category);
    const pinnedIds = new Set(filteredPinned.map((v) => v.youtube_id));
    const dedupedYt = ytItems.filter((v) => !pinnedIds.has(v.youtube_id));

    return {
      pinned: filteredPinned,
      youtube: dedupedYt,
      videos: [...filteredPinned, ...dedupedYt],
      youtubeConfigured: Boolean(config.youtubeApiKey),
    };
  }

  static async addPinnedVideo({ title, youtube_url, category, channel_name, description }, actorEmail) {
    const youtube_id = extractYouTubeId(youtube_url);
    if (!youtube_id) {
      throw Object.assign(new Error('Please provide a valid YouTube video URL or 11-character video ID.'), {
        statusCode: 400,
      });
    }

    const record = {
      id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: String(title || '').trim(),
      youtube_id,
      youtube_url: `https://www.youtube.com/watch?v=${youtube_id}`,
      category: category || 'General Fraud',
      channel_name: String(channel_name || 'Official / Curated').trim(),
      description: String(description || '').trim(),
      created_by: actorEmail || 'admin',
      created_at: new Date().toISOString(),
    };

    pinnedVideos.unshift(record);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('trending_videos').insert([record]);
      } catch {
        // Memory store remains active
      }
    }

    return {
      ...record,
      thumbnail: buildThumbnail(record.youtube_id),
      source: 'admin_pinned',
    };
  }

  static async deletePinnedVideo(id) {
    const idx = pinnedVideos.findIndex((v) => v.id === id);
    if (idx === -1) return null;
    const [removed] = pinnedVideos.splice(idx, 1);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('trending_videos').delete().eq('id', removed.id);
      } catch {
        // Memory store remains active
      }
    }

    return removed;
  }
}
