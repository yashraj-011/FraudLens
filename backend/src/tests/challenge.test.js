import test from 'node:test';
import assert from 'node:assert/strict';
import { ChallengeService, SCAM_CHALLENGE_QUESTIONS } from '../services/challengeService.js';

test('ChallengeService: 15-question bank draws 5 randomized questions without answer keys and issues certificateId', () => {
  assert.ok(SCAM_CHALLENGE_QUESTIONS.length >= 15);
  const qs = ChallengeService.getPublicQuestions(5);
  assert.equal(qs.length, 5);
  assert.ok(qs.every((q) => q.correctOptionId === undefined));

  const perfectAnswers = {};
  const drawnIds = qs.map((q) => q.id);
  for (const id of drawnIds) {
    const full = SCAM_CHALLENGE_QUESTIONS.find((item) => item.id === id);
    perfectAnswers[id] = full.correctOptionId;
  }
  const graded = ChallengeService.gradeAnswers(perfectAnswers, drawnIds);
  assert.equal(graded.score, 5);
  assert.equal(graded.total, 5);
  assert.equal(graded.tier.title, 'Scam-Proof Legend');
  assert.ok(graded.certificateId && graded.certificateId.startsWith('FL-CERT-'));
});

test('ChallengeService: creates bootcamp contest, ranks entries by score & speed, and blocks duplicate emails', async () => {
  const contest = await ChallengeService.createContest(
    {
      title: 'Jalgaon College Cyber Bootcamp',
      code: 'JLG2026',
      institution: 'Jalgaon Engineering College',
      prize_pool: '₹5,000 + Certificates',
      entry_fee: 0,
      visibility: 'public',
    },
    'admin@example.com'
  );
  assert.equal(contest.code, 'JLG2026');

  const perfect = {};
  for (const q of SCAM_CHALLENGE_QUESTIONS) perfect[q.id] = q.correctOptionId;

  // Slower 5/5 entry
  const slow = await ChallengeService.submitContestEntry({
    code: 'JLG2026',
    participant_name: 'Rohan Patil',
    email: 'rohan@example.com',
    institution: 'Jalgaon',
    answers: perfect,
    time_taken_ms: 35000,
  });
  assert.equal(slow.rank, 1);

  // Faster 5/5 entry should take Rank #1 via speed tiebreaker
  const fast = await ChallengeService.submitContestEntry({
    code: 'JLG2026',
    participant_name: 'Priya Deshmukh',
    email: 'priya@example.com',
    institution: 'Jalgaon',
    answers: perfect,
    time_taken_ms: 18500,
  });
  assert.equal(fast.rank, 1);
  assert.equal(fast.leaderboard[0].participant_name, 'Priya Deshmukh');
  assert.equal(fast.leaderboard[1].participant_name, 'Rohan Patil');

  // Duplicate email attempt should be rejected with 409
  await assert.rejects(
    () =>
      ChallengeService.submitContestEntry({
        code: 'JLG2026',
        participant_name: 'Priya Deshmukh',
        email: 'priya@example.com',
        answers: perfect,
        time_taken_ms: 10000,
      }),
    (err) => err.statusCode === 409
  );

  // Clean up test contest
  await ChallengeService.deleteContest('JLG2026');
});

test('ChallengeService: startContestAttempt locks same questions on resume and enforces single attempt', async () => {
  await ChallengeService.createContest(
    { title: 'Fairness Lock Test', code: 'LOCK2026', entry_fee: 0, visibility: 'private' },
    'admin@example.com'
  );

  const first = await ChallengeService.startContestAttempt({
    code: 'LOCK2026',
    email: 'student@example.com',
    participant_name: 'Student One',
  });
  assert.equal(first.resumed, false);
  assert.equal(first.questions.length, 5);

  // Calling start again (e.g. after browser refresh) resumes the exact same question set
  const resumed = await ChallengeService.startContestAttempt({
    code: 'LOCK2026',
    email: 'student@example.com',
    participant_name: 'Student One',
  });
  assert.equal(resumed.resumed, true);
  assert.deepEqual(
    resumed.questions.map((q) => q.id),
    first.questions.map((q) => q.id)
  );

  // Clean up
  await ChallengeService.deleteContest('LOCK2026');
});
