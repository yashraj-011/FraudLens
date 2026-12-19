import React, { useCallback, useEffect, useRef, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { sensitizationApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const SCALES = { S: 0.9, M: 1, L: 1.2, XL: 1.4 };
const VOICE_LANG = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };

const UI = {
  en: {
    eyebrow: 'Audience-aware learning',
    title: 'Cyber Safety Academy',
    desc: 'Practical, fictional lessons and Spot-the-Scam practice for Children, Youth, Senior Citizens, Normal Citizens, and Women.',
    notice: 'Learning-purpose notice:',
    noticeBody:
      'Digital Sensitization content is for general awareness and education. Examples are fictional and do not replace official reporting. For real incidents in India, call 1930 or visit cybercrime.gov.in.',
    textSize: 'Text size',
    safeguard: 'Safeguard:',
    pathProgress: 'Path progress',
    lessonsWord: 'lessons',
    pathCompleted: '★ Path completed',
    completed: '✓ Completed',
    notStarted: 'Not started',
    bestScore: 'Best score',
    startLesson: 'Start lesson',
    reviewLesson: 'Review lesson',
    backTo: 'Back to lessons',
    listen: '🔊 Listen to lesson',
    stopAudio: '⏹ Stop audio',
    noVoice: 'A voice for this language may not be installed on your device.',
    objective: 'Objective',
    warningSigns: 'Warning signs to watch for:',
    safeAction: 'Recommended safe action:',
    practice: 'Practice: Spot the Scam',
    selectClues: 'Select the suspicious clues in this fictional message:',
    checkClues: 'Check clues',
    clueYes: '✓ Suspicious clue',
    clueNo: '✕ Normal phrase',
    explanation: 'Explanation:',
    quickCheck: 'Quick Check',
    submit: 'Submit answer',
    correct: '✓ Correct!',
    incorrect: '✕ Not quite.',
    summary: 'Your result',
    scenarioScore: 'Spot the Scam',
    quizScore: 'Quick Check',
    overall: 'Overall',
    retry: '↺ Retry practice',
    nextLesson: 'Next lesson →',
    nextUp: 'Up next:',
    allDone: 'You have completed every lesson in this path.',
    checklist: 'Repeatable Safety Checklist',
    checklistDone: 'done',
    resources: 'Official Awareness Resources',
    source: 'Source',
    reviewed: 'Last reviewed',
    loading: 'Loading lessons…',
    loadError: 'Could not load lessons. Please check your connection and try again.',
    min: 'min',
    diff: { Beginner: 'Beginner', Intermediate: 'Intermediate' },
  },
  hi: {
    eyebrow: 'दर्शक-अनुकूल सीख',
    title: 'साइबर सुरक्षा अकादमी',
    desc: 'बच्चों, युवाओं, वरिष्ठ नागरिकों, सामान्य नागरिकों और महिलाओं के लिए व्यावहारिक, काल्पनिक पाठ और स्कैम-पहचान अभ्यास।',
    notice: 'सीखने के उद्देश्य की सूचना:',
    noticeBody:
      'डिजिटल संवेदनशीलता की सामग्री सामान्य जागरूकता और शिक्षा के लिए है। उदाहरण काल्पनिक हैं और आधिकारिक रिपोर्टिंग का विकल्प नहीं हैं। भारत में किसी असली घटना के लिए 1930 पर कॉल करें या cybercrime.gov.in पर जाएं।',
    textSize: 'अक्षर का आकार',
    safeguard: 'सुरक्षा उपाय:',
    pathProgress: 'पथ की प्रगति',
    lessonsWord: 'पाठ',
    pathCompleted: '★ पथ पूरा हुआ',
    completed: '✓ पूरा हुआ',
    notStarted: 'शुरू नहीं हुआ',
    bestScore: 'सर्वश्रेष्ठ स्कोर',
    startLesson: 'पाठ शुरू करें',
    reviewLesson: 'पाठ दोहराएं',
    backTo: 'पाठों पर वापस जाएं',
    listen: '🔊 पाठ सुनें',
    stopAudio: '⏹ ऑडियो रोकें',
    noVoice: 'हो सकता है इस भाषा की आवाज़ आपके डिवाइस पर इंस्टॉल न हो।',
    objective: 'उद्देश्य',
    warningSigns: 'इन चेतावनी संकेतों पर ध्यान दें:',
    safeAction: 'सुझाई गई सुरक्षित कार्रवाई:',
    practice: 'अभ्यास: स्कैम पहचानें',
    selectClues: 'इस काल्पनिक संदेश में संदिग्ध संकेत चुनें:',
    checkClues: 'संकेत जांचें',
    clueYes: '✓ संदिग्ध संकेत',
    clueNo: '✕ सामान्य वाक्यांश',
    explanation: 'व्याख्या:',
    quickCheck: 'त्वरित जांच',
    submit: 'उत्तर जमा करें',
    correct: '✓ सही!',
    incorrect: '✕ बिल्कुल सही नहीं।',
    summary: 'आपका परिणाम',
    scenarioScore: 'स्कैम पहचान',
    quizScore: 'त्वरित जांच',
    overall: 'कुल',
    retry: '↺ अभ्यास दोबारा करें',
    nextLesson: 'अगला पाठ →',
    nextUp: 'आगे:',
    allDone: 'आपने इस पथ के सभी पाठ पूरे कर लिए हैं।',
    checklist: 'दोहराने योग्य सुरक्षा चेकलिस्ट',
    checklistDone: 'पूरे',
    resources: 'आधिकारिक जागरूकता संसाधन',
    source: 'स्रोत',
    reviewed: 'अंतिम समीक्षा',
    loading: 'पाठ लोड हो रहे हैं…',
    loadError: 'पाठ लोड नहीं हो सके। कृपया कनेक्शन जांचकर फिर कोशिश करें।',
    min: 'मिनट',
    diff: { Beginner: 'शुरुआती', Intermediate: 'मध्यम' },
  },
  mr: {
    eyebrow: 'प्रेक्षकानुरूप शिक्षण',
    title: 'सायबर सुरक्षा अकादमी',
    desc: 'मुले, तरुण, ज्येष्ठ नागरिक, सामान्य नागरिक आणि महिलांसाठी व्यावहारिक, काल्पनिक धडे आणि स्कॅम ओळखण्याचा सराव.',
    notice: 'शिक्षणाच्या उद्देशाची सूचना:',
    noticeBody:
      'डिजिटल संवेदनशीलतेचा मजकूर सामान्य जागरूकता आणि शिक्षणासाठी आहे. उदाहरणे काल्पनिक आहेत आणि अधिकृत तक्रारीला पर्याय नाहीत. भारतात खऱ्या घटनेसाठी 1930 वर कॉल करा किंवा cybercrime.gov.in ला भेट द्या.',
    textSize: 'अक्षरांचा आकार',
    safeguard: 'सुरक्षा उपाय:',
    pathProgress: 'मार्गाची प्रगती',
    lessonsWord: 'धडे',
    pathCompleted: '★ मार्ग पूर्ण',
    completed: '✓ पूर्ण',
    notStarted: 'सुरू केले नाही',
    bestScore: 'सर्वोत्तम गुण',
    startLesson: 'धडा सुरू करा',
    reviewLesson: 'धडा पुन्हा पाहा',
    backTo: 'धड्यांकडे परत जा',
    listen: '🔊 धडा ऐका',
    stopAudio: '⏹ ऑडिओ थांबवा',
    noVoice: 'या भाषेचा आवाज तुमच्या डिव्हाइसवर इन्स्टॉल नसू शकतो.',
    objective: 'उद्दिष्ट',
    warningSigns: 'या धोक्याच्या संकेतांकडे लक्ष द्या:',
    safeAction: 'सुचवलेली सुरक्षित कृती:',
    practice: 'सराव: स्कॅम ओळखा',
    selectClues: 'या काल्पनिक संदेशातील संशयास्पद संकेत निवडा:',
    checkClues: 'संकेत तपासा',
    clueYes: '✓ संशयास्पद संकेत',
    clueNo: '✕ सामान्य वाक्य',
    explanation: 'स्पष्टीकरण:',
    quickCheck: 'झटपट तपासणी',
    submit: 'उत्तर सबमिट करा',
    correct: '✓ बरोबर!',
    incorrect: '✕ अगदी बरोबर नाही.',
    summary: 'तुमचा निकाल',
    scenarioScore: 'स्कॅम ओळख',
    quizScore: 'झटपट तपासणी',
    overall: 'एकूण',
    retry: '↺ सराव पुन्हा करा',
    nextLesson: 'पुढील धडा →',
    nextUp: 'पुढे:',
    allDone: 'तुम्ही या मार्गातील सर्व धडे पूर्ण केले आहेत.',
    checklist: 'पुन्हा वापरता येणारी सुरक्षा चेकलिस्ट',
    checklistDone: 'पूर्ण',
    resources: 'अधिकृत जागरूकता संसाधने',
    source: 'स्रोत',
    reviewed: 'शेवटचा आढावा',
    loading: 'धडे लोड होत आहेत…',
    loadError: 'धडे लोड करता आले नाहीत. कृपया कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.',
    min: 'मिनिटे',
    diff: { Beginner: 'सुरुवातीचा', Intermediate: 'मध्यम' },
  },
};

export default function SensitizationPage() {
  const { lang } = useLanguage();
  const { profileName } = useAuth();
  const L = UI[lang] || UI.en;

  const [tracks, setTracks] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [checkedItems, setCheckedItems] = useState([]);
  const [resources, setResources] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loadState, setLoadState] = useState('loading'); // loading | ready | error

  const [selectedTrack, setSelectedTrack] = useState('youth');
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);

  const [textScale, setTextScale] = useState(() => localStorage.getItem('fraudlens_text_scale') || 'M');

  // Practice state
  const [selectedClues, setSelectedClues] = useState([]);
  const [scenarioChecked, setScenarioChecked] = useState(false);
  const [quizChoice, setQuizChoice] = useState('');
  const [quizChecked, setQuizChecked] = useState(false);
  const [result, setResult] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [voiceMissing, setVoiceMissing] = useState(false);

  const practiceRef = useRef(null);
  const topRef = useRef(null);

  const scale = SCALES[textScale] || 1;
  const fs = (n) => Math.round(n * scale * 10) / 10;

  const stopAudio = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const resetPractice = useCallback(() => {
    setSelectedClues([]);
    setScenarioChecked(false);
    setQuizChoice('');
    setQuizChecked(false);
    setResult(null);
  }, []);

  // Load tracks/lessons/checklist in the selected language
  useEffect(() => {
    let alive = true;
    setLoadState((s) => (s === 'ready' ? 'ready' : 'loading'));
    sensitizationApi
      .getTracks(lang)
      .then((res) => {
        if (!alive) return;
        if (res.data?.success) {
          const d = res.data.data;
          setTracks(d.tracks || []);
          setLessons(d.lessons || []);
          setChecklist(d.checklist || []);
          setResources(d.resources || []);
          setLoadState('ready');
        } else {
          setLoadState('error');
        }
      })
      .catch(() => alive && setLoadState('error'));
    return () => {
      alive = false;
    };
  }, [lang]);

  // Progress + saved checklist (language independent)
  useEffect(() => {
    sensitizationApi
      .getProgress()
      .then((res) => res.data?.success && setProgress(res.data.data || []))
      .catch(() => {});
    sensitizationApi
      .getChecklist()
      .then((res) => res.data?.success && setCheckedItems(res.data.data || []))
      .catch(() => {});
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  // (Re)load the open lesson whenever it or the language changes. Practice state is kept.
  useEffect(() => {
    if (!activeLessonId) {
      setActiveLesson(null);
      return undefined;
    }
    let alive = true;
    sensitizationApi
      .getLesson(activeLessonId, lang)
      .then((res) => {
        if (alive && res.data?.success) setActiveLesson(res.data.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [activeLessonId, lang]);

  useEffect(() => {
    stopAudio();
  }, [lang, activeLessonId, stopAudio]);

  const changeScale = (key) => {
    setTextScale(key);
    try {
      localStorage.setItem('fraudlens_text_scale', key);
    } catch {
      // Ignore storage errors
    }
  };

  const openLesson = (lessonId) => {
    stopAudio();
    resetPractice();
    setActiveLessonId(lessonId);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const closeLesson = () => {
    stopAudio();
    resetPractice();
    setActiveLessonId(null);
  };

  const toggleClue = (id) => {
    if (scenarioChecked) return;
    setSelectedClues((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const scenarioPercent = () => {
    if (!activeLesson) return 0;
    const clues = activeLesson.scenario.options.filter((o) => o.isClue);
    const hits = selectedClues.filter((id) => activeLesson.scenario.options.find((o) => o.id === id)?.isClue).length;
    const misses = selectedClues.length - hits;
    return Math.max(0, Math.round(((hits - misses) / Math.max(clues.length, 1)) * 100));
  };

  const handleSubmitQuiz = async () => {
    if (!activeLesson || !quizChoice) return;
    const quizCorrect = quizChoice === activeLesson.quiz.correct_answer;
    const quizPct = quizCorrect ? 100 : 0;
    const scenarioPct = scenarioChecked ? scenarioPercent() : null;
    const overall = scenarioPct === null ? quizPct : Math.round((scenarioPct + quizPct) / 2);

    setQuizChecked(true);
    setResult({ quizCorrect, scenarioPct, overall });

    try {
      const res = await sensitizationApi.saveProgress(activeLesson.id, overall);
      if (res.data?.success) {
        const saved = res.data.data;
        setProgress((prev) => [saved, ...prev.filter((p) => p.lesson_id !== saved.lesson_id)]);
      }
    } catch {
      // Result is still shown even if saving fails
    }
  };

  const handleRetry = () => {
    resetPractice();
    requestAnimationFrame(() => practiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const handleSpeak = () => {
    if (!window.speechSynthesis || !activeLesson) return;
    if (speaking) {
      stopAudio();
      return;
    }
    const code = VOICE_LANG[lang] || 'en-IN';
    const voices = window.speechSynthesis.getVoices();
    setVoiceMissing(voices.length > 0 && !voices.some((v) => v.lang.toLowerCase().startsWith(code.slice(0, 2))));

    const text = [
      activeLesson.title,
      activeLesson.content,
      `${L.warningSigns} ${activeLesson.warning_signs.join('. ')}`,
      `${L.safeAction} ${activeLesson.recommended_action}`,
    ].join('. ');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = code;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const toggleChecklistItem = async (itemId) => {
    const nowChecked = !checkedItems.includes(itemId);
    setCheckedItems((prev) => (nowChecked ? [...prev, itemId] : prev.filter((i) => i !== itemId)));
    try {
      await sensitizationApi.saveChecklistItem(itemId, nowChecked);
    } catch {
      // Roll back if it could not be saved
      setCheckedItems((prev) => (nowChecked ? prev.filter((i) => i !== itemId) : [...prev, itemId]));
    }
  };

  const trackLessons = lessons.filter((l) => l.track_id === selectedTrack);
  const currentTrack = tracks.find((t) => t.id === selectedTrack);
  const completedIds = new Set(progress.map((p) => p.lesson_id));
  const bestScoreFor = (id) => progress.find((p) => p.lesson_id === id)?.best_score;
  const doneCount = trackLessons.filter((l) => completedIds.has(l.id)).length;
  const trackPct = trackLessons.length ? Math.round((doneCount / trackLessons.length) * 100) : 0;

  const nextLesson = (() => {
    if (!activeLesson) return null;
    const idx = trackLessons.findIndex((l) => l.id === activeLesson.id);
    if (idx < 0) return null;
    const ordered = [...trackLessons.slice(idx + 1), ...trackLessons.slice(0, idx)];
    return ordered.find((l) => !completedIds.has(l.id)) || null;
  })();

  const durationLabel = (d) => (d || '').replace('min', L.min);
  const checklistDone = checklist.filter((c) => checkedItems.includes(c.id)).length;

  return (
    <div style={{ fontSize: `${fs(14)}px` }} translate={lang !== 'en' ? 'no' : undefined} ref={topRef}>
      <PageHeader
        eyebrow={L.eyebrow}
        title={L.title}
        description={L.desc}
        actions={
          <div role="group" aria-label={L.textSize} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--muted)', marginRight: 2 }}>{L.textSize}</span>
            {Object.keys(SCALES).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={textScale === key}
                aria-label={`${L.textSize} ${key}`}
                onClick={() => changeScale(key)}
                style={{
                  minWidth: 38,
                  height: 36,
                  borderRadius: 8,
                  border: textScale === key ? '2px solid var(--blue)' : '1px solid var(--border)',
                  background: textScale === key ? '#edf5ff' : '#fff',
                  color: 'var(--ink)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: 12 + Object.keys(SCALES).indexOf(key) * 2,
                }}
              >
                A
              </button>
            ))}
          </div>
        }
      />

      <div className="admin-note" style={{ marginBottom: 18 }}>
        <Icon name="alert" />
        <p style={{ fontSize: fs(12) }}>
          <strong>{L.notice}</strong> {L.noticeBody}
        </p>
      </div>

      {loadState === 'loading' && <p style={{ color: 'var(--muted)' }}>{L.loading}</p>}
      {loadState === 'error' && (
        <p role="alert" style={{ color: '#c0392b' }}>
          {L.loadError}
        </p>
      )}

      {/* Audience path selector */}
      <div className="admin-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 20 }}>
        {tracks.map((tr) => {
          const active = tr.id === selectedTrack;
          return (
            <button
              key={tr.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedTrack(tr.id);
                closeLesson();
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
              <strong style={{ fontSize: fs(16), color: 'var(--ink)' }}>{tr.name}</strong>
              <span style={{ fontSize: fs(12), color: 'var(--muted)', lineHeight: 1.4 }}>{tr.description}</span>
            </button>
          );
        })}
      </div>

      {currentTrack && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: fs(12), color: 'var(--muted)', margin: '0 0 10px' }}>
            <Icon name="shield" size={14} /> <strong>{L.safeguard}</strong> {currentTrack.safeguard}
          </p>
          <div style={{ padding: '12px 16px', borderRadius: 10, background: '#fff', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: fs(12), fontWeight: 600, marginBottom: 6 }}>
                <span>{currentTrack.name} · {L.pathProgress}</span>
                <span>{doneCount} / {trackLessons.length} {L.lessonsWord} ({trackPct}%)</span>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={trackPct}
                style={{ height: 8, borderRadius: 999, background: '#e8edf3', overflow: 'hidden' }}
              >
                <div style={{ width: `${trackPct}%`, height: '100%', background: trackPct === 100 ? '#1a7f4b' : 'var(--blue)', transition: 'width 0.3s ease' }} />
              </div>
            </div>
            {trackPct === 100 && trackLessons.length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ padding: '4px 10px', borderRadius: 999, background: '#eefaf3', color: '#1a7f4b', fontSize: fs(12), fontWeight: 700 }}>
                  {L.pathCompleted}
                </span>
                {selectedTrack !== 'children' && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const w = window.open('', '_blank', 'width=820,height=580');
                      if (!w) return;
                      w.document.write(`
                        <html><head><title>FraudLens Cyber Safety Certificate</title></head>
                        <body style="font-family:Georgia,serif;display:flex;align-items:center;justify-content:center;min-height:94vh;background:#f8fafc;margin:0;">
                          <div style="border:8px double #1668e3;padding:48px 56px;max-width:680px;text-align:center;background:#fff;border-radius:12px;">
                            <div style="letter-spacing:3px;font-size:12px;color:#1668e3;font-family:Arial,sans-serif;font-weight:700;">FRAUDLENS · CYBER SAFETY ACADEMY</div>
                            <h1 style="margin:14px 0 6px;font-size:32px;color:#102542;">Certificate of Completion</h1>
                            <p style="color:#64748b;font-family:Arial,sans-serif;font-size:14px;">This certifies that</p>
                            <h2 style="font-size:28px;color:#1668e3;margin:12px 0;border-bottom:2px solid #e2e8f0;padding-bottom:8px;">${profileName || 'FraudLens Learner'}</h2>
                            <p style="font-family:Arial,sans-serif;font-size:15px;color:#102542;line-height:1.6;">has completed the <strong>${currentTrack.name}</strong> learning path in FraudLens Cyber Safety Academy (${trackLessons.length} lessons &amp; Spot-the-Scam exercises).</p>
                            <p style="margin-top:28px;font-family:Arial,sans-serif;font-size:12px;color:#64748b;">Issued on ${new Date().toLocaleDateString('en-IN')} · Awareness &amp; Education Certificate</p>
                            <button onclick="window.print()" style="margin-top:20px;padding:10px 20px;background:#1668e3;color:#fff;border:0;border-radius:6px;cursor:pointer;font-family:Arial,sans-serif;">Print / Save as PDF</button>
                          </div>
                        </body></html>
                      `);
                      w.document.close();
                    }}
                  >
                    🎓 Certificate
                  </Button>
                )}
              </div>
            ) : (
              !activeLesson && trackLessons.find((l) => !completedIds.has(l.id)) && (
                <Button
                  variant="primary"
                  onClick={() => openLesson(trackLessons.find((l) => !completedIds.has(l.id)).id)}
                >
                  Continue Learning →
                </Button>
              )
            )}
          </div>
        </div>
      )}

      {/* Lesson list or active lesson */}
      {!activeLesson ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 24 }}>
          {trackLessons.map((l) => {
            const done = completedIds.has(l.id);
            const best = bestScoreFor(l.id);
            return (
              <div key={l.id} className="panel" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="flag">{l.topic}</span>
                  <span style={{ fontSize: fs(12), color: 'var(--muted)' }}>
                    {durationLabel(l.duration)} · {L.diff[l.difficulty] || l.difficulty}
                  </span>
                </div>
                <h3 style={{ margin: 0, fontSize: fs(16), color: 'var(--ink)' }}>{l.title}</h3>
                <p style={{ margin: 0, fontSize: fs(13), color: 'var(--muted)', lineHeight: 1.5 }}>{l.objective}</p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 8, flexWrap: 'wrap' }}>
                  {done ? (
                    <span style={{ fontSize: fs(12), fontWeight: 700, color: '#1a7f4b' }}>
                      {L.completed}
                      {typeof best === 'number' ? ` · ${L.bestScore}: ${best}%` : ''}
                    </span>
                  ) : (
                    <span style={{ fontSize: fs(12), color: 'var(--muted)' }}>{L.notStarted}</span>
                  )}
                  <Button variant="primary" onClick={() => openLesson(l.id)}>
                    {done ? L.reviewLesson : L.startLesson}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <section className="panel" style={{ padding: '22px 24px', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <Button variant="secondary" onClick={closeLesson}>
              ← {L.backTo}
            </Button>
            <Button variant="secondary" onClick={handleSpeak}>
              {speaking ? L.stopAudio : L.listen}
            </Button>
          </div>
          {voiceMissing && (
            <p role="status" style={{ fontSize: fs(12), color: '#7f6b48', margin: '0 0 10px' }}>{L.noVoice}</p>
          )}

          <span className="flag">{activeLesson.topic} · {durationLabel(activeLesson.duration)}</span>
          <h2 style={{ margin: '10px 0 6px', fontSize: fs(20), color: 'var(--ink)' }}>{activeLesson.title}</h2>
          <p style={{ margin: '0 0 14px', fontSize: fs(13), color: 'var(--blue)', fontWeight: 600 }}>
            {L.objective}: {activeLesson.objective}
          </p>
          <p style={{ margin: '0 0 16px', lineHeight: 1.7, color: 'var(--ink)' }}>{activeLesson.content}</p>

          <div style={{ padding: '14px 16px', borderRadius: 10, background: '#fff8e6', border: '1px solid #ffe29a', marginBottom: 16 }}>
            <strong style={{ display: 'block', marginBottom: 6, color: '#7f6b48' }}>{L.warningSigns}</strong>
            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6, color: 'var(--ink)' }}>
              {activeLesson.warning_signs.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 10, background: '#eefaf3', border: '1px solid #b7ebc9', marginBottom: 22 }}>
            <strong style={{ color: '#1a7f4b' }}>{L.safeAction} </strong>
            <span>{activeLesson.recommended_action}</span>
          </div>

          {/* Spot the Scam */}
          <div ref={practiceRef} style={{ borderTop: '1px solid var(--border)', paddingTop: 18, marginBottom: 22 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: fs(16) }}>{L.practice}</h3>
            <div style={{ padding: '14px 16px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)', marginBottom: 12, fontStyle: 'italic', lineHeight: 1.6 }}>
              {activeLesson.scenario.prompt}
            </div>
            <p style={{ color: 'var(--muted)', marginBottom: 8 }}>{L.selectClues}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              {activeLesson.scenario.options.map((opt) => {
                const picked = selectedClues.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={picked}
                    disabled={scenarioChecked}
                    onClick={() => toggleClue(opt.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: picked ? '2px solid var(--blue)' : '1px solid var(--border)',
                      background: picked ? '#edf5ff' : '#fff',
                      cursor: scenarioChecked ? 'default' : 'pointer',
                      fontSize: 'inherit',
                      color: 'var(--ink)',
                    }}
                  >
                    {picked ? '☑ ' : '☐ '}
                    {opt.text}
                    {scenarioChecked && <strong> — {opt.isClue ? L.clueYes : L.clueNo}</strong>}
                  </button>
                );
              })}
            </div>
            {!scenarioChecked ? (
              <Button variant="primary" onClick={() => setScenarioChecked(true)} disabled={selectedClues.length === 0}>
                {L.checkClues}
              </Button>
            ) : (
              <div style={{ padding: '12px 14px', borderRadius: 8, background: '#edf5ff' }}>
                <strong>{L.explanation}</strong> {activeLesson.scenario.explanation}
              </div>
            )}
          </div>

          {/* Quick Check */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: fs(16) }}>{L.quickCheck}</h3>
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
                    cursor: quizChecked ? 'default' : 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="quiz"
                    value={opt}
                    disabled={quizChecked}
                    checked={quizChoice === opt}
                    onChange={() => setQuizChoice(opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
            {!quizChecked && (
              <Button variant="primary" onClick={handleSubmitQuiz} disabled={!quizChoice}>
                {L.submit}
              </Button>
            )}

            {quizChecked && result && (
              <>
                <div
                  role="status"
                  style={{
                    marginTop: 4,
                    padding: '12px 14px',
                    borderRadius: 8,
                    background: result.quizCorrect ? '#eefaf3' : '#fff0f1',
                    border: `1px solid ${result.quizCorrect ? '#b7ebc9' : '#f5c2c7'}`,
                  }}
                >
                  <strong>{result.quizCorrect ? L.correct : L.incorrect} </strong>
                  {activeLesson.quiz.explanation}
                </div>

                <div style={{ marginTop: 16, padding: '16px 18px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)' }}>
                  <h4 style={{ margin: '0 0 10px', fontSize: fs(15) }}>{L.summary}</h4>
                  <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', marginBottom: 14 }}>
                    {result.scenarioPct !== null && (
                      <div>
                        <div style={{ fontSize: fs(22), fontWeight: 800, color: 'var(--ink)' }}>{result.scenarioPct}%</div>
                        <div style={{ fontSize: fs(12), color: 'var(--muted)' }}>{L.scenarioScore}</div>
                      </div>
                    )}
                    <div>
                      <div style={{ fontSize: fs(22), fontWeight: 800, color: 'var(--ink)' }}>{result.quizCorrect ? '100%' : '0%'}</div>
                      <div style={{ fontSize: fs(12), color: 'var(--muted)' }}>{L.quizScore}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: fs(22), fontWeight: 800, color: 'var(--blue)' }}>{result.overall}%</div>
                      <div style={{ fontSize: fs(12), color: 'var(--muted)' }}>{L.overall}</div>
                    </div>
                  </div>

                  {nextLesson ? (
                    <p style={{ margin: '0 0 12px', color: 'var(--muted)' }}>
                      {L.nextUp} <strong style={{ color: 'var(--ink)' }}>{nextLesson.title}</strong>
                    </p>
                  ) : (
                    <p style={{ margin: '0 0 12px', color: '#1a7f4b', fontWeight: 600 }}>{L.allDone}</p>
                  )}

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button variant="secondary" onClick={handleRetry}>{L.retry}</Button>
                    {nextLesson ? (
                      <Button variant="primary" onClick={() => openLesson(nextLesson.id)}>{L.nextLesson}</Button>
                    ) : (
                      <Button variant="primary" onClick={closeLesson}>{L.backTo}</Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <p style={{ marginTop: 18, fontSize: fs(11), color: 'var(--muted)' }}>
            {L.source}: {activeLesson.source} · {L.reviewed}: {activeLesson.reviewed_at}
          </p>
        </section>
      )}

      {/* Saved safety checklist */}
      <section className="panel" style={{ padding: '18px 20px', marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0, fontSize: fs(15) }}>{L.checklist}</h3>
          <span style={{ fontSize: fs(12), color: 'var(--muted)' }}>
            {checklistDone} / {checklist.length} {L.checklistDone}
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {checklist.map((item) => (
            <label key={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, lineHeight: 1.6, cursor: 'pointer', color: 'var(--ink)' }}>
              <input
                type="checkbox"
                checked={checkedItems.includes(item.id)}
                onChange={() => toggleChecklistItem(item.id)}
                style={{ marginTop: 5, width: 16, height: 16 }}
              />
              <span style={{ textDecoration: checkedItems.includes(item.id) ? 'line-through' : 'none', opacity: checkedItems.includes(item.id) ? 0.7 : 1 }}>
                {item.text}
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* Official resources */}
      {resources.length > 0 && (
        <section className="panel" style={{ padding: '18px 20px' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: fs(15) }}>{L.resources}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {resources.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ padding: '12px 14px', borderRadius: 8, border: '1px solid var(--border)', textDecoration: 'none', color: 'var(--ink)', background: '#fafbfd' }}
              >
                <strong style={{ display: 'block', fontSize: fs(13), color: 'var(--blue)' }}>{res.title} ↗</strong>
                <span style={{ fontSize: fs(11), color: 'var(--muted)' }}>{res.owner}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
