import React, { useEffect, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { sensitizationApi } from '../services/api';

export default function SensitizationPage() {
  const [tracks, setTracks] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [resources, setResources] = useState([]);
  const [progress, setProgress] = useState([]);

  const [selectedTrack, setSelectedTrack] = useState('youth');
  const [activeLesson, setActiveLesson] = useState(null);
  const [largeText, setLargeText] = useState(false);

  // Interactive practice state
  const [selectedClues, setSelectedClues] = useState([]);
  const [scenarioChecked, setScenarioChecked] = useState(false);
  const [quizChoice, setQuizChoice] = useState('');
  const [quizChecked, setQuizChecked] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    Promise.allSettled([sensitizationApi.getTracks(), sensitizationApi.getProgress()]).then(
      ([tRes, pRes]) => {
        if (tRes.status === 'fulfilled' && tRes.value?.data?.success) {
          const d = tRes.value.data.data;
          setTracks(d.tracks || []);
          setLessons(d.lessons || []);
          setChecklist(d.checklist || []);
          setResources(d.resources || []);
        }
        if (pRes.status === 'fulfilled' && pRes.value?.data?.success) {
          setProgress(pRes.value.data.data || []);
        }
      }
    );
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  const openLesson = async (lessonId) => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
    setSelectedClues([]);
    setScenarioChecked(false);
    setQuizChoice('');
    setQuizChecked(false);
    try {
      const res = await sensitizationApi.getLesson(lessonId);
      if (res.data?.success) {
        setActiveLesson(res.data.data);
      }
    } catch {
      // Ignore load error
    }
  };

  const toggleClue = (id) => {
    if (scenarioChecked) return;
    setSelectedClues((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleCheckQuiz = async () => {
    if (!activeLesson || !quizChoice) return;
    setQuizChecked(true);
    const isCorrect = quizChoice === activeLesson.quiz.correct_answer;
    const score = isCorrect ? 100 : 50;
    try {
      const res = await sensitizationApi.saveProgress(activeLesson.id, score);
      if (res.data?.success) {
        const saved = res.data.data;
        setProgress((prev) => [
          saved,
          ...prev.filter((p) => p.lesson_id !== saved.lesson_id),
        ]);
      }
    } catch {
      // Ignore save error
    }
  };

  const handleSpeak = (text) => {
    if (!window.speechSynthesis) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    utter.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const trackLessons = lessons.filter((l) => l.track_id === selectedTrack);
  const currentTrackObj = tracks.find((t) => t.id === selectedTrack);
  const completedIds = new Set(progress.map((p) => p.lesson_id));
  const trackCompletedCount = trackLessons.filter((l) => completedIds.has(l.id)).length;
  const trackPct = trackLessons.length > 0 ? Math.round((trackCompletedCount / trackLessons.length) * 100) : 0;

  return (
    <div style={{ fontSize: largeText ? '17px' : 'inherit' }}>
      <PageHeader
        eyebrow="Audience-aware learning"
        title="Digital Sensitization"
        description="Practical, fictional lessons and Spot-the-Scam practice for Children, Youth, and Senior Citizens."
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button
              variant={largeText ? 'primary' : 'secondary'}
              onClick={() => setLargeText((v) => !v)}
            >
              {largeText ? 'Aa Large Text: ON' : 'Aa Large Text'}
            </Button>
          </div>
        }
      />

      {/* Learning-purpose disclaimer */}
      <div className="admin-note" style={{ marginBottom: 18 }}>
        <Icon name="alert" />
        <p>
          <strong>Learning-purpose notice:</strong> Digital Sensitization content is for general awareness and education. Examples are fictional and do not replace official reporting. For real incidents in India, call <strong>1930</strong> or visit <strong>cybercrime.gov.in</strong>.
        </p>
      </div>

      {/* Audience Path Selector */}
      <div className="admin-stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {tracks.map((tr) => {
          const active = tr.id === selectedTrack;
          return (
            <button
              key={tr.id}
              type="button"
              onClick={() => {
                setSelectedTrack(tr.id);
                setActiveLesson(null);
              }}
              style={{
                textAlign: 'left',
                padding: '16px 18px',
                borderRadius: 12,
                border: active ? '2px solid var(--blue)' : '1px solid var(--border)',
                background: active ? '#edf5ff' : '#fff',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span className="flag" style={{ alignSelf: 'flex-start' }}>{tr.badge}</span>
              <strong style={{ fontSize: 16, color: 'var(--ink)' }}>{tr.name}</strong>
              <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>{tr.description}</span>
            </button>
          );
        })}
      </div>

      {currentTrackObj && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 10px' }}>
            <Icon name="shield" size={14} /> <strong>Safeguard:</strong> {currentTrackObj.safeguard}
          </p>
          <div style={{ padding: '12px 16px', borderRadius: 10, background: '#fff', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                <span>{currentTrackObj.name} Path Progress</span>
                <span>{trackCompletedCount} / {trackLessons.length} lessons ({trackPct}%)</span>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: '#e8edf3', overflow: 'hidden' }}>
                <div style={{ width: `${trackPct}%`, height: '100%', background: trackPct === 100 ? '#1a7f4b' : 'var(--blue)', transition: 'width 0.3s ease' }} />
              </div>
            </div>
            {trackPct === 100 && trackLessons.length > 0 && (
              <span style={{ padding: '4px 10px', borderRadius: 999, background: '#eefaf3', color: '#1a7f4b', fontSize: 12, fontWeight: 700 }}>
                ★ Path Completed
              </span>
            )}
          </div>
        </div>
      )}

      {/* Lesson List OR Active Lesson View */}
      {!activeLesson ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 24 }}>
          {trackLessons.map((l) => {
            const done = completedIds.has(l.id);
            return (
              <div
                key={l.id}
                className="panel"
                style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="flag">{l.topic}</span>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{l.duration} · {l.difficulty}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 16, color: 'var(--ink)' }}>{l.title}</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{l.objective}</p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 }}>
                  {done ? (
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#1a7f4b' }}>✓ Completed</span>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>Not started</span>
                  )}
                  <Button variant="primary" onClick={() => openLesson(l.id)}>
                    {done ? 'Review lesson' : 'Start lesson'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <section className="panel" style={{ padding: '22px 24px', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <Button variant="secondary" onClick={() => setActiveLesson(null)}>
              ← Back to {currentTrackObj?.name} lessons
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                handleSpeak(
                  `${activeLesson.title}. ${activeLesson.content}. Recommended action: ${activeLesson.recommended_action}`
                )
              }
            >
              {speaking ? '⏹ Stop audio' : '🔊 Listen to lesson'}
            </Button>
          </div>

          <span className="flag">{activeLesson.topic} · {activeLesson.duration}</span>
          <h2 style={{ margin: '10px 0 6px', fontSize: 20, color: 'var(--ink)' }}>{activeLesson.title}</h2>
          <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--blue)', fontWeight: 600 }}>
            Objective: {activeLesson.objective}
          </p>
          <p style={{ margin: '0 0 16px', lineHeight: 1.7, color: 'var(--ink)' }}>{activeLesson.content}</p>

          <div style={{ padding: '14px 16px', borderRadius: 10, background: '#fff8e6', border: '1px solid #ffe29a', marginBottom: 16 }}>
            <strong style={{ display: 'block', marginBottom: 6, color: '#7f6b48' }}>Warning signs to watch for:</strong>
            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6, color: 'var(--ink)' }}>
              {activeLesson.warning_signs.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 10, background: '#eefaf3', border: '1px solid #b7ebc9', marginBottom: 22 }}>
            <strong style={{ color: '#1a7f4b' }}>Recommended safe action: </strong>
            <span>{activeLesson.recommended_action}</span>
          </div>

          {/* Step 2: Spot the Scam */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18, marginBottom: 22 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Practice: Spot the Scam</h3>
            <div style={{ padding: '14px 16px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)', marginBottom: 12, fontStyle: 'italic' }}>
              {activeLesson.scenario.prompt}
            </div>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>Select the suspicious clues in this fictional message:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              {activeLesson.scenario.options.map((opt) => {
                const picked = selectedClues.includes(opt.id);
                let labelSuffix = '';
                if (scenarioChecked) {
                  labelSuffix = opt.isClue ? ' ✓ (Suspicious clue)' : ' ✕ (Normal phrase)';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleClue(opt.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: picked ? '2px solid var(--blue)' : '1px solid var(--border)',
                      background: picked ? '#edf5ff' : '#fff',
                      cursor: 'pointer',
                      fontSize: 'inherit',
                    }}
                  >
                    {picked ? '☑ ' : '☐ '}
                    {opt.text}
                    <strong>{labelSuffix}</strong>
                  </button>
                );
              })}
            </div>
            {!scenarioChecked ? (
              <Button variant="primary" onClick={() => setScenarioChecked(true)} disabled={selectedClues.length === 0}>
                Check clues
              </Button>
            ) : (
              <div style={{ padding: '12px 14px', borderRadius: 8, background: '#edf5ff', fontSize: 13 }}>
                <strong>Explanation:</strong> {activeLesson.scenario.explanation}
              </div>
            )}
          </div>

          {/* Step 3: Quick Quiz */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Quick Check</h3>
            <p style={{ fontWeight: 600, marginBottom: 10 }}>{activeLesson.quiz.question}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              {activeLesson.quiz.options.map((opt) => (
                <label
                  key={opt}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: quizChoice === opt ? '2px solid var(--blue)' : '1px solid var(--border)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="quiz"
                    value={opt}
                    checked={quizChoice === opt}
                    onChange={() => {
                      setQuizChoice(opt);
                      setQuizChecked(false);
                    }}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
            <Button variant="primary" onClick={handleCheckQuiz} disabled={!quizChoice}>
              Submit answer
            </Button>
            {quizChecked && (
              <div
                style={{
                  marginTop: 12,
                  padding: '12px 14px',
                  borderRadius: 8,
                  background: quizChoice === activeLesson.quiz.correct_answer ? '#eefaf3' : '#fff0f1',
                  fontSize: 13,
                }}
              >
                <strong>
                  {quizChoice === activeLesson.quiz.correct_answer ? '✓ Correct! ' : '✕ Not quite. '}
                </strong>
                {activeLesson.quiz.explanation}
              </div>
            )}
          </div>

          <p style={{ marginTop: 18, fontSize: 11, color: 'var(--muted)' }}>
            Source: {activeLesson.source} · Last reviewed: {activeLesson.reviewed_at}
          </p>
        </section>
      )}

      {/* Repeatable Safety Checklist */}
      <section className="panel" style={{ padding: '18px 20px', marginBottom: 18 }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Repeatable Safety Checklist</h3>
        <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, fontSize: 13, color: 'var(--ink)' }}>
          {checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Official Reference Resources */}
      {resources.length > 0 && (
        <section className="panel" style={{ padding: '18px 20px' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Official Awareness Resources</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {resources.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '12px 14px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  textDecoration: 'none',
                  color: 'var(--ink)',
                  background: '#fafbfd',
                }}
              >
                <strong style={{ display: 'block', fontSize: 13, color: 'var(--blue)' }}>{res.title} ↗</strong>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{res.owner}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
