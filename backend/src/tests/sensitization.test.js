import test from 'node:test';
import assert from 'node:assert/strict';
import { SensitizationService } from '../services/sensitizationService.js';

const LANGS = ['hi', 'mr'];

test('Sensitization: every lesson has a complete hi and mr translation', () => {
  const lessons = SensitizationService.getTracksAndLessons('en').lessons;
  assert.ok(lessons.length >= 9, 'expected at least 9 lessons');

  for (const { id } of lessons) {
    const en = SensitizationService.getLessonById(id, 'en');
    for (const lang of LANGS) {
      const loc = SensitizationService.getLessonById(id, lang);
      assert.equal(loc.language, lang, `${id} should be served in ${lang}`);
      assert.notEqual(loc.title, en.title, `${id}/${lang} title is not translated`);
      assert.equal(loc.warning_signs.length, en.warning_signs.length, `${id}/${lang} warning sign count`);
      assert.equal(loc.scenario.options.length, en.scenario.options.length, `${id}/${lang} scenario option count`);
      assert.equal(loc.quiz.options.length, en.quiz.options.length, `${id}/${lang} quiz option count`);
    }
  }
});

test('Sensitization: translated lessons keep the same answers as English', () => {
  const lessons = SensitizationService.getTracksAndLessons('en').lessons;
  for (const { id } of lessons) {
    const en = SensitizationService.getLessonById(id, 'en');
    const enCorrectIndex = en.quiz.options.indexOf(en.quiz.correct_answer);
    assert.ok(enCorrectIndex >= 0, `${id} English correct answer must be one of its options`);

    for (const lang of LANGS) {
      const loc = SensitizationService.getLessonById(id, lang);
      assert.ok(loc.quiz.options.includes(loc.quiz.correct_answer), `${id}/${lang} correct answer must be an option`);
      assert.equal(loc.quiz.options.indexOf(loc.quiz.correct_answer), enCorrectIndex, `${id}/${lang} correct option moved`);
      assert.deepEqual(
        loc.scenario.options.map((o) => o.isClue),
        en.scenario.options.map((o) => o.isClue),
        `${id}/${lang} clue flags differ from English`
      );
    }
  }
});

test('Sensitization: unknown language falls back to English and checklist ids stay stable', () => {
  const fallback = SensitizationService.getTracksAndLessons('xx');
  assert.equal(fallback.language, 'en');

  const en = SensitizationService.getTracksAndLessons('en').checklist;
  for (const lang of LANGS) {
    const loc = SensitizationService.getTracksAndLessons(lang).checklist;
    assert.deepEqual(loc.map((c) => c.id), en.map((c) => c.id));
    assert.notEqual(loc[0].text, en[0].text, `${lang} checklist not translated`);
  }
});

test('Sensitization: checklist ticks persist per user and reject unknown items', async () => {
  const user = `test-user-${Date.now()}`;
  const first = SensitizationService.getTracksAndLessons('en').checklist[0].id;

  assert.deepEqual(await SensitizationService.getChecklist(user), []);
  await SensitizationService.setChecklistItem(user, first, true);
  assert.deepEqual(await SensitizationService.getChecklist(user), [first]);
  await SensitizationService.setChecklistItem(user, first, false);
  assert.deepEqual(await SensitizationService.getChecklist(user), []);
  assert.equal(await SensitizationService.setChecklistItem(user, 'not-a-real-item', true), null);
});
