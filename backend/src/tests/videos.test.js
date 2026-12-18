import test from 'node:test';
import assert from 'node:assert/strict';
import { extractYouTubeId, isRelevantFraudVideo, VideoService } from '../services/videoService.js';

test('VideoService: isRelevantFraudVideo accepts genuine cyber fraud videos and rejects clickbait/Shorts', () => {
  assert.equal(
    isRelevantFraudVideo({ title: 'Digital Arrest Scam Alert: How to Stay Safe', channel_name: 'Hindustan Times' }),
    true
  );
  assert.equal(
    isRelevantFraudVideo({ title: 'दीपावली से पहले हो जाओ सावधान #shorts #scamalert', channel_name: 'Quick Betu 360' }),
    false
  );
  assert.equal(
    isRelevantFraudVideo({ title: 'Funny Dance Prank Video', description: 'cyber fraud tag', channel_name: 'Prankster' }),
    false
  );
});

test('VideoService: extractYouTubeId parses standard, short, shorts, embed, and raw IDs', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=10'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://example.com/not-youtube'), null);
  assert.equal(extractYouTubeId('invalid'), null);
});

test('VideoService: addPinnedVideo, getTrendingVideos, and deletePinnedVideo work end-to-end', async () => {
  const added = await VideoService.addPinnedVideo(
    {
      title: 'Test Cyber Awareness Video',
      youtube_url: 'https://youtu.be/dQw4w9WgXcQ',
      category: 'UPI Fraud',
      channel_name: 'Cyber Dost',
      description: 'Test description',
    },
    'admin@example.com'
  );

  assert.equal(added.youtube_id, 'dQw4w9WgXcQ');
  assert.equal(added.source, 'admin_pinned');

  const list = await VideoService.getTrendingVideos('UPI Fraud');
  assert.ok(list.pinned.some((v) => v.id === added.id));

  const removed = await VideoService.deletePinnedVideo(added.id);
  assert.equal(removed.id, added.id);

  const after = await VideoService.getTrendingVideos('UPI Fraud');
  assert.ok(!after.pinned.some((v) => v.id === added.id));
});
