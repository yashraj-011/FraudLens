import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { challengeApi } from '../services/api';

function downloadScoreCardPng({
  score,
  total,
  tierTitle,
  tierBadge,
  timeSeconds,
  participantName,
  contestTitle,
  sponsorName,
  rank,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#071426');
  grad.addColorStop(0.55, '#0f294a');
  grad.addColorStop(1, '#102a43');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  const accentColor = score >= 4 ? '#10b981' : score >= 3 ? '#f59e0b' : '#ef4444';
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, 1080, 18);

  // Top Pill
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.beginPath();
  ctx.roundRect(72, 68, 490, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('FRAUDLENS • 2026 SCAM CHALLENGE', 100, 105);

  if (contestTitle) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(`🏆 ${contestTitle}`, 72, 184);
  }

  // Main Headline
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px system-ui, -apple-system, sans-serif';
  ctx.fillText(participantName ? `${participantName} scored` : 'I scored', 72, contestTitle ? 268 : 240);

  // Huge Score Box
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(72, contestTitle ? 310 : 285, 936, 285, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.font = '900 132px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${score}/${total}`, 120, contestTitle ? 458 : 432);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 42px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${tierBadge} ${tierTitle}`, 400, contestTitle ? 420 : 395);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  const metaLine = rank
    ? `Rank #${rank} on Live Leaderboard  •  Completed in ${timeSeconds}s`
    : `Completed in ${timeSeconds} seconds  •  60-Second Challenge`;
  ctx.fillText(metaLine, 400, contestTitle ? 476 : 452);

  // Challenge CTA box
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 650, 936, 175, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 38px system-ui, -apple-system, sans-serif';
  ctx.fillText('Can you spot all 5 Indian cyber scams in 60s?', 112, 725);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('Try free: fraud-lens-sand.vercel.app/challenge', 112, 784);

  if (sponsorName) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Powered by ${sponsorName}`, 72, 920);
  }

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('India Cyber Fraud Helpline: Dial 1930  |  cybercrime.gov.in', 72, 995);

  const link = document.createElement('a');
  link.download = `FraudLens-Scam-Challenge-${score}of${total}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function downloadVerifiedCertificatePng({
  participantName,
  score,
  total,
  contestTitle,
  sponsorName,
  certificateId,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 990;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Classic crisp cream/white certificate background with navy & gold border
  ctx.fillStyle = '#fcfcfd';
  ctx.fillRect(0, 0, 1400, 990);

  ctx.strokeStyle = '#0f294a';
  ctx.lineWidth = 24;
  ctx.strokeRect(26, 26, 1348, 938);

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 52, 1296, 886);

  // Top Header Ribbon
  ctx.fillStyle = '#0f294a';
  ctx.fillRect(52, 52, 1296, 150);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRAUDLENS INDIA • CYBER SAFETY & DIGITAL LITERACY INITIATIVE', 700, 112);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('CERTIFICATE OF CYBER AWARENESS', 700, 168);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('THIS CERTIFIES THAT', 700, 290);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 62px Georgia, serif';
  ctx.fillText(participantName || 'Cyber-Smart Citizen', 700, 375);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(340, 405);
  ctx.lineTo(1060, 405);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `has successfully completed the "${contestTitle || '2026 India Cyber Scam Challenge'}"`,
    700,
    470
  );
  ctx.fillText(
    `achieving a verified score of ${score}/${total} (${Math.round((score / total) * 100)}%) in recognizing modern cyber-fraud patterns.`,
    700,
    514
  );

  // Score Seal Badge
  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(490, 560, 420, 88, 44);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(`🛡️ VERIFIED CYBER-SMART • ${score}/${total}`, 700, 614);

  if (sponsorName) {
    ctx.fillStyle = '#475569';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Bootcamp / Challenge Partner: ${sponsorName}`, 700, 710);
  }

  // Footer details
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Issued: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 110, 845);
  ctx.fillStyle = '#64748b';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Verification ID: ${certificateId || 'FL-CERT-2026'}`, 110, 878);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('FraudLens Pattern Intelligence', 1290, 845);
  ctx.fillStyle = '#0284c7';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('fraud-lens-sand.vercel.app/challenge', 1290, 878);

  const link = document.createElement('a');
  link.download = `FraudLens-Certificate-${(participantName || 'Participant').replace(/\s+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function MockScamScreen({ question }) {
  const stylesByType = {
    upi: {
      headerBg: '#4c1d95',
      headerLabel: 'UPI COLLECT REQUEST',
      border: '#c4b5fd',
      bodyBg: '#f5f3ff',
      badgeColor: '#6d28d9',
    },
    videocall: {
      headerBg: '#991b1b',
      headerLabel: '● INCOMING VIDEO CALL',
      border: '#fca5a5',
      bodyBg: '#fef2f2',
      badgeColor: '#dc2626',
    },
    sms: {
      headerBg: '#1e293b',
      headerLabel: 'SMS INBOX MESSAGE',
      border: '#cbd5e1',
      bodyBg: '#f8fafc',
      badgeColor: '#334155',
    },
    whatsapp: {
      headerBg: '#065f46',
      headerLabel: 'WHATSAPP GROUP CHAT',
      border: '#86efac',
      bodyBg: '#f0fdf4',
      badgeColor: '#15803d',
    },
    kyc: {
      headerBg: '#0f766e',
      headerLabel: 'WHATSAPP ATTACHMENT',
      border: '#99f6e4',
      bodyBg: '#f0fdfa',
      badgeColor: '#0f766e',
    },
  };

  const st = stylesByType[question.mockType] || stylesByType.sms;

  return (
    <div
      style={{
        borderRadius: 14,
        overflow: 'hidden',
        border: `1.5px solid ${st.border}`,
        background: st.bodyBg,
        marginBottom: 16,
      }}
    >
      <div
        style={{
          background: st.headerBg,
          color: '#ffffff',
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: '0.05em',
        }}
      >
        <span>{st.headerLabel}</span>
        <span style={{ opacity: 0.85 }}>{question.badge}</span>
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: st.badgeColor, marginBottom: 4 }}>
          From: {question.sender}
        </div>
        <div style={{ fontSize: 16.5, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>
          {question.headline}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {(question.mockLines || []).map((line, idx) => (
            <div
              key={idx}
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                background: '#ffffff',
                border: '1px solid rgba(15, 23, 42, 0.08)',
                fontSize: 13.5,
                color: '#1e293b',
                lineHeight: 1.5,
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ScamChallengePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, profileName, profileEmail } = useAuth();

  const initialCode = searchParams.get('code') || '';
  const [activeTab, setActiveTab] = useState(initialCode ? 'contests' : 'viral');

  // Shared questions
  const [questions, setQuestions] = useState([]);

  // ─── Free 60s Viral Challenge State ────────────────────────────
  const [viralStage, setViralStage] = useState('intro'); // intro | playing | result
  const [viralIdx, setViralIdx] = useState(0);
  const [viralAnswers, setViralAnswers] = useState({});
  const [viralTimeLeft, setViralTimeLeft] = useState(60);
  const viralStartRef = useRef(0);
  const [viralTimeTakenSec, setViralTimeTakenSec] = useState(0);
  const [viralResult, setViralResult] = useState(null);
  const [viralCopied, setViralCopied] = useState(false);

  // ─── Live Bootcamp & Website Contests State ────────────────────
  const [publicContests, setPublicContests] = useState([]);
  const [roomCodeInput, setRoomCodeInput] = useState(initialCode);
  const [selectedContest, setSelectedContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [contestError, setContestError] = useState('');
  const [contestLoading, setContestLoading] = useState(false);

  // Contest Registration & Play State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regInstitution, setRegInstitution] = useState('');
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [paying, setPaying] = useState(false);

  const [contestStage, setContestStage] = useState('lobby'); // lobby | playing | submitted
  const [contestIdx, setContestIdx] = useState(0);
  const [contestAnswers, setContestAnswers] = useState({});
  const [contestTimeLeft, setContestTimeLeft] = useState(60);
  const contestStartRef = useRef(0);
  const [contestSubmitting, setContestSubmitting] = useState(false);
  const [contestSubmission, setContestSubmission] = useState(null);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [projectorMode, setProjectorMode] = useState(false);

  const fetchFreshQuestions = useCallback(async () => {
    try {
      const res = await challengeApi.getQuestions();
      if (res.data?.success) {
        setQuestions(res.data.data || []);
        return res.data.data || [];
      }
    } catch {
      // Keep existing set
    }
    return questions;
  }, [questions]);

  // Auto-fill existing logged-in FraudLens website users
  useEffect(() => {
    if (isAuthenticated) {
      if (profileName && !regName) setRegName(profileName);
      if (profileEmail && !regEmail) setRegEmail(profileEmail);
    }
  }, [isAuthenticated, profileName, profileEmail]);

  useEffect(() => {
    challengeApi
      .getQuestions()
      .then((res) => {
        if (res.data?.success) setQuestions(res.data.data || []);
      })
      .catch(() => {});

    challengeApi
      .listContests()
      .then((res) => {
        if (res.data?.success) setPublicContests(res.data.data || []);
      })
      .catch(() => {});
  }, []);

  const loadContest = useCallback(
    async (codeToLoad) => {
      const clean = String(codeToLoad || '').trim().toUpperCase();
      if (!clean) return;
      setContestLoading(true);
      setContestError('');
      try {
        const res = await challengeApi.getContest(clean);
        if (res.data?.success) {
          setSelectedContest(res.data.data.contest);
          setLeaderboard(res.data.data.leaderboard || []);
          setContestStage('lobby');
          setContestSubmission(null);
          setPaymentInfo(null);
          setSearchParams({ code: clean }, { replace: true });
        }
      } catch (err) {
        setContestError(err.response?.data?.error || `Could not find contest "${clean}".`);
      } finally {
        setContestLoading(false);
      }
    },
    [setSearchParams]
  );

  // Auto-open contest if QR / URL had ?code=XYZ
  useEffect(() => {
    if (initialCode) {
      setActiveTab('contests');
      loadContest(initialCode);
    }
  }, [initialCode, loadContest]);

  // Auto-refresh live leaderboard (every 5s in Projector Mode, 15s normally)
  useEffect(() => {
    if (activeTab !== 'contests' || !selectedContest?.code || contestStage === 'playing') return undefined;
    const intervalMs = projectorMode ? 5_000 : 15_000;
    const timer = setInterval(() => {
      challengeApi
        .getContest(selectedContest.code)
        .then((res) => {
          if (res.data?.success) {
            setSelectedContest(res.data.data.contest);
            setLeaderboard(res.data.data.leaderboard || []);
          }
        })
        .catch(() => {});
    }, intervalMs);
    return () => clearInterval(timer);
  }, [activeTab, selectedContest?.code, contestStage, projectorMode]);

  // ─── Free Viral Timer ──────────────────────────────────────────
  const finishViralChallenge = useCallback(
    async (finalAnswers) => {
      const elapsedMs = Math.max(1000, performance.now() - viralStartRef.current);
      setViralTimeTakenSec(Number((elapsedMs / 1000).toFixed(1)));
      try {
        const res = await challengeApi.gradeFree(
          finalAnswers,
          questions.map((q) => q.id)
        );
        if (res.data?.success) {
          setViralResult(res.data.data);
          setViralStage('result');
        }
      } catch {
        setViralStage('intro');
      }
    },
    [questions]
  );

  useEffect(() => {
    if (viralStage !== 'playing') return undefined;
    if (viralTimeLeft <= 0) {
      finishViralChallenge(viralAnswers);
      return undefined;
    }
    const id = setTimeout(() => setViralTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [viralStage, viralTimeLeft, viralAnswers, finishViralChallenge]);

  const handleStartViral = async () => {
    await fetchFreshQuestions();
    setViralAnswers({});
    setViralIdx(0);
    setViralTimeLeft(60);
    setViralResult(null);
    viralStartRef.current = performance.now();
    setViralStage('playing');
  };

  const handlePickViralOption = (qId, optionId) => {
    const nextAnswers = { ...viralAnswers, [qId]: optionId };
    setViralAnswers(nextAnswers);
    if (viralIdx + 1 < questions.length) {
      setViralIdx((i) => i + 1);
    } else {
      finishViralChallenge(nextAnswers);
    }
  };

  // ─── Contest Timer & Submission ────────────────────────────────
  const submitContest = useCallback(
    async (finalAnswers) => {
      if (!selectedContest || contestSubmitting) return;
      setContestSubmitting(true);
      setContestError('');
      const elapsedMs = Math.max(2000, Math.round(performance.now() - contestStartRef.current));
      try {
        const res = await challengeApi.submitEntry(selectedContest.code, {
          participant_name: regName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim(),
          institution: regInstitution.trim(),
          answers: finalAnswers,
          question_ids: questions.map((q) => q.id),
          time_taken_ms: elapsedMs,
          payment_status: paymentInfo?.payment_status || 'free',
          razorpay_order_id: paymentInfo?.razorpay_order_id || null,
          razorpay_payment_id: paymentInfo?.razorpay_payment_id || null,
        });
        if (res.data?.success) {
          setContestSubmission(res.data.data);
          setLeaderboard(res.data.data.leaderboard || []);
          setContestStage('submitted');
        }
      } catch (err) {
        setContestError(err.response?.data?.error || 'Could not submit contest entry.');
        setContestStage('lobby');
      } finally {
        setContestSubmitting(false);
      }
    },
    [selectedContest, contestSubmitting, regName, regEmail, regPhone, regInstitution, paymentInfo]
  );

  useEffect(() => {
    if (contestStage !== 'playing') return undefined;
    if (contestTimeLeft <= 0) {
      submitContest(contestAnswers);
      return undefined;
    }
    const id = setTimeout(() => setContestTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [contestStage, contestTimeLeft, contestAnswers, submitContest]);

  const beginContestPlay = async () => {
    if (!selectedContest) return;
    setContestError('');
    try {
      const res = await challengeApi.startAttempt(selectedContest.code, {
        email: regEmail.trim(),
        participant_name: regName.trim(),
      });
      if (res.data?.success) {
        const { questions: assignedQs, remaining_seconds } = res.data.data;
        setQuestions(assignedQs || []);
        setContestAnswers({});
        setContestIdx(0);
        setContestTimeLeft(remaining_seconds || 60);
        setShowQuitConfirm(false);
        contestStartRef.current = performance.now();
        setContestStage('playing');
      }
    } catch (err) {
      setContestError(err.response?.data?.error || 'Could not start contest attempt.');
    }
  };

  const handleRegisterAndStartContest = async (e) => {
    e.preventDefault();
    if (!selectedContest) return;
    if (regName.trim().length < 2 || !regEmail.trim().includes('@')) {
      setContestError('Please enter your full name and a valid email address.');
      return;
    }
    setContestError('');

    // Free contest -> start immediately
    if (!selectedContest.entry_fee || selectedContest.entry_fee <= 0 || paymentInfo) {
      beginContestPlay();
      return;
    }

    // Paid skill contest -> Razorpay checkout (or Demo fallback)
    setPaying(true);
    try {
      const orderRes = await challengeApi.createOrder(selectedContest.code);
      const order = orderRes.data?.data;
      if (order?.free) {
        beginContestPlay();
        return;
      }

      if (order?.mode === 'razorpay' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: order.key_id,
          amount: order.amount,
          currency: order.currency,
          name: 'FraudLens Skill Contest',
          description: `Entry fee for ${selectedContest.title}`,
          order_id: order.order_id,
          prefill: { name: regName.trim(), email: regEmail.trim(), contact: regPhone.trim() },
          handler: async (response) => {
            try {
              const ver = await challengeApi.verifyPayment(selectedContest.code, response);
              if (ver.data?.success) {
                setPaymentInfo(ver.data.data);
                beginContestPlay();
              }
            } catch {
              setContestError('Payment verification failed. Please contact support.');
            }
          },
          theme: { color: '#0284c7' },
        });
        rzp.open();
      } else {
        // Demo checkout confirmation
        const ver = await challengeApi.verifyPayment(selectedContest.code, {
          mode: 'demo',
          razorpay_order_id: order?.order_id || `demo_${Date.now()}`,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
        });
        if (ver.data?.success) {
          setPaymentInfo(ver.data.data);
          beginContestPlay();
        }
      }
    } catch (err) {
      setContestError(err.response?.data?.error || 'Could not initiate contest registration payment.');
    } finally {
      setPaying(false);
    }
  };

  const handlePickContestOption = (qId, optionId) => {
    const nextAnswers = { ...contestAnswers, [qId]: optionId };
    setContestAnswers(nextAnswers);
    if (contestIdx + 1 < questions.length) {
      setContestIdx((i) => i + 1);
    } else {
      submitContest(nextAnswers);
    }
  };

  const shareViralWhatsApp = () => {
    if (!viralResult) return;
    const url = `${window.location.origin}/challenge`;
    const msg =
      `🛡️ I scored ${viralResult.score}/${viralResult.total} (${viralResult.tier.title}) in ${viralTimeTakenSec}s on FraudLens's 60-Second 2026 Scam Challenge!\n\n` +
      `Most people fail Question 2 (Digital Arrest). Can you beat my score?\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const copyViralLink = async () => {
    if (!viralResult) return;
    try {
      await navigator.clipboard.writeText(
        `I scored ${viralResult.score}/${viralResult.total} (${viralResult.tier.title}) on FraudLens's 60-Second 2026 Scam Challenge! Can you beat me? ${window.location.origin}/challenge`
      );
      setViralCopied(true);
      setTimeout(() => setViralCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Interactive Cyber Challenge & Bootcamps"
        title="Can You Spot the 2026 Scam?"
        description="Test your cyber-fraud instincts in 60 seconds, share your score card, or join a live FraudLens website & college bootcamp contest to win prizes."
      />

      {/* Mode Switcher Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setActiveTab('viral')}
          style={{
            padding: '10px 18px',
            borderRadius: 12,
            border: activeTab === 'viral' ? '1.5px solid #0284c7' : '1px solid #cbd5e1',
            background: activeTab === 'viral' ? '#0284c7' : '#ffffff',
            color: activeTab === 'viral' ? '#ffffff' : '#1e293b',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          ⚡ 60-Second Viral Challenge (Free)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('contests')}
          style={{
            padding: '10px 18px',
            borderRadius: 12,
            border: activeTab === 'contests' ? '1.5px solid #d97706' : '1px solid #cbd5e1',
            background: activeTab === 'contests' ? '#d97706' : '#ffffff',
            color: activeTab === 'contests' ? '#ffffff' : '#1e293b',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          🏆 Live Contests & Bootcamps ({publicContests.length})
        </button>
      </div>

      {/* ══════════════════ TAB 1: FREE 60-SECOND VIRAL CHALLENGE ══════════════════ */}
      {activeTab === 'viral' && (
        <section className="card" style={{ padding: 24, maxWidth: 820 }}>
          {viralStage === 'intro' && (
            <div style={{ textAlign: 'center', padding: '14px 8px' }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: '#eff6ff',
                  color: '#0369a1',
                  fontSize: 12,
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                ⚡ 5 REALISTIC INDIAN SCAM SCREENS • 60 SECONDS
              </span>
              <h2 style={{ margin: '0 0 10px', fontSize: 28, color: '#0f172a' }}>
                Are You Scam-Proof in 2026?
              </h2>
              <p style={{ margin: '0 auto 22px', maxWidth: 560, fontSize: 15, color: '#475569', lineHeight: 1.6 }}>
                Spot fake UPI collect requests, Digital Arrest video calls, phishing courier links, WhatsApp stock groups, and malicious KYC APKs before the clock hits zero. Get a shareable WhatsApp/Instagram score card at the end!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <Button onClick={handleStartViral} icon="arrow" disabled={questions.length === 0}>
                  Start 60-Second Challenge
                </Button>
                <Button variant="secondary" onClick={() => setActiveTab('contests')}>
                  Join a Live Prize Contest 🏆
                </Button>
              </div>
            </div>
          )}

          {viralStage === 'playing' && questions[viralIdx] && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setViralStage('intro');
                      setViralAnswers({});
                      setViralIdx(0);
                      setViralTimeLeft(60);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#334155',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ← Exit
                  </button>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>
                    Question {viralIdx + 1} of {questions.length}
                  </span>
                </div>
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    background: viralTimeLeft <= 15 ? '#fef2f2' : '#f1f5f9',
                    color: viralTimeLeft <= 15 ? '#dc2626' : '#0f172a',
                    fontWeight: 800,
                    fontSize: 13.5,
                  }}
                >
                  ⏱️ {viralTimeLeft}s left
                </span>
              </div>

              <div style={{ height: 6, background: '#e2e8f0', borderRadius: 999, marginBottom: 18, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${((viralIdx + 1) / questions.length) * 100}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #0284c7, #06b6d4)',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>

              <MockScamScreen question={questions[viralIdx]} />

              <h3 style={{ margin: '0 0 12px', fontSize: 16.5, color: '#0f172a' }}>
                {questions[viralIdx].prompt}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {questions[viralIdx].options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickViralOption(questions[viralIdx].id, opt.id)}
                    style={{
                      textAlign: 'left',
                      padding: '13px 16px',
                      borderRadius: 12,
                      border: '1.5px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#0f172a',
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ color: '#0284c7', fontWeight: 800, marginRight: 8 }}>
                      {opt.id.toUpperCase()}.
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {viralStage === 'result' && viralResult && (
            <div>
              <div
                style={{
                  background: 'linear-gradient(145deg, #071426 0%, #0f294a 100%)',
                  color: '#ffffff',
                  borderRadius: 16,
                  padding: 24,
                  marginBottom: 20,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: '#38bdf8', letterSpacing: '0.08em' }}>
                  YOUR 2026 SCAM CHALLENGE SCORE
                </div>
                <div style={{ fontSize: 54, fontWeight: 900, margin: '6px 0', color: viralResult.score >= 4 ? '#34d399' : '#fbbf24' }}>
                  {viralResult.score}/{viralResult.total}
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
                  {viralResult.tier.badge} {viralResult.tier.title}
                </div>
                <div style={{ fontSize: 13.5, color: '#cbd5e1', marginBottom: 18 }}>
                  Completed in {viralTimeTakenSec} seconds • Share your score card and challenge friends!
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={shareViralWhatsApp}
                    style={{
                      padding: '10px 16px',
                      borderRadius: 10,
                      border: 'none',
                      background: '#16a34a',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: 13.5,
                      cursor: 'pointer',
                    }}
                  >
                    Share on WhatsApp
                  </button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      downloadScoreCardPng({
                        score: viralResult.score,
                        total: viralResult.total,
                        tierTitle: viralResult.tier.title,
                        tierBadge: viralResult.tier.badge,
                        timeSeconds: viralTimeTakenSec,
                        participantName: isAuthenticated ? profileName : '',
                      })
                    }
                  >
                    Download Score Card (PNG)
                  </Button>
                  <Button variant="ghost" onClick={copyViralLink}>
                    {viralCopied ? '✓ Copied!' : 'Copy Challenge Text'}
                  </Button>
                  {viralResult.certificateId && (
                    <Button
                      variant="secondary"
                      onClick={() =>
                        downloadVerifiedCertificatePng({
                          participantName: isAuthenticated ? profileName : 'Cyber-Smart Citizen',
                          score: viralResult.score,
                          total: viralResult.total,
                          contestTitle: '2026 India Cyber Scam Challenge',
                          certificateId: viralResult.certificateId,
                        })
                      }
                    >
                      🎓 Download Verified Certificate
                    </Button>
                  )}
                </div>
              </div>

              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Answer Breakdown</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {viralResult.results.map((r, i) => (
                  <div
                    key={r.id}
                    style={{
                      padding: 13,
                      borderRadius: 12,
                      background: r.isCorrect ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${r.isCorrect ? '#bbf7d0' : '#fecaca'}`,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: r.isCorrect ? '#166534' : '#991b1b', marginBottom: 4 }}>
                      {r.isCorrect ? '✓' : '✕'} Q{i + 1}: {r.category}
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: '#334155', lineHeight: 1.5 }}>{r.explanation}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Button onClick={handleStartViral}>Play Again</Button>
                <Button variant="secondary" onClick={() => setActiveTab('contests')}>
                  Enter a Live Contest to Win Prizes 🏆
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ══════════════════ TAB 2: LIVE BOOTCAMP & WEBSITE CONTESTS ══════════════════ */}
      {activeTab === 'contests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Join by Bootcamp Room Code Bar */}
          <section className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16 }}>Have a College / Bootcamp Room Code?</h3>
                <small style={{ color: '#64748b' }}>
                  Enter the room code shown on your bootcamp projector (e.g. <strong>INDIA2026</strong>) or pick any open contest below.
                </small>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadContest(roomCodeInput);
                }}
                style={{ display: 'flex', gap: 8 }}
              >
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. INDIA2026)"
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    fontSize: 13.5,
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    minWidth: 190,
                  }}
                />
                <Button type="submit" disabled={contestLoading}>
                  {contestLoading ? 'Opening...' : 'Join Room'}
                </Button>
              </form>
            </div>
            {contestError && (
              <div style={{ marginTop: 10, padding: '9px 12px', borderRadius: 8, background: '#fef2f2', color: '#b91c1c', fontSize: 13 }}>
                {contestError}
              </div>
            )}
          </section>

          {/* Open Public Contests (Existing Website Users + Everyone) */}
          {!selectedContest && (
            <section className="card" style={{ padding: 20 }}>
              <div style={{ marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 17 }}>Open Contests for All FraudLens Users</h3>
                <small style={{ color: '#64748b' }}>
                  Already using FraudLens? Join any live contest below in 1 tap—top scorers ranked by score & fastest time win prizes!
                </small>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 }}>
                {publicContests.map((c) => (
                  <article
                    key={c.code}
                    style={{
                      padding: 16,
                      borderRadius: 14,
                      border: '1.5px solid #e2e8f0',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: c.status === 'live' ? '#dcfce7' : '#f1f5f9',
                            color: c.status === 'live' ? '#166534' : '#475569',
                          }}
                        >
                          ● {c.status.toUpperCase()}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#0284c7' }}>
                          Code: {c.code}
                        </span>
                      </div>
                      <h4 style={{ margin: '0 0 6px', fontSize: 16, color: '#0f172a' }}>{c.title}</h4>
                      <div style={{ fontSize: 12.5, color: '#64748b', marginBottom: 8 }}>
                        🏫 {c.institution}
                        {c.sponsor_name ? ` • Sponsored by ${c.sponsor_name}` : ''}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#b45309', marginBottom: 4 }}>
                        🏆 Prize Pool: {c.prize_pool}
                      </div>
                      <div style={{ fontSize: 12.5, color: '#475569' }}>
                        Entry: <strong>{c.entry_fee > 0 ? `₹${c.entry_fee}` : 'FREE'}</strong> • {c.participant_count || 0} participant
                        {c.participant_count === 1 ? '' : 's'}
                      </div>
                    </div>

                    <Button onClick={() => loadContest(c.code)} icon="arrow">
                      {c.status === 'live' ? 'Enter Contest & Leaderboard' : 'View Leaderboard'}
                    </Button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Selected Contest Arena + Live Leaderboard */}
          {selectedContest && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 20, alignItems: 'start' }}>
              {/* Left: Registration / Timed Quiz / Result */}
              <section className="card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedContest(null);
                      setSearchParams({}, { replace: true });
                    }}
                    style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 700, fontSize: 13, cursor: 'pointer', padding: 0 }}
                  >
                    ← All Contests
                  </button>
                  <span style={{ fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: '#eff6ff', color: '#0369a1' }}>
                    Room: {selectedContest.code}
                  </span>
                </div>

                <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>{selectedContest.title}</h2>
                <div style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>
                  🏫 {selectedContest.institution}
                  {selectedContest.sponsor_name ? ` • Powered by ${selectedContest.sponsor_name}` : ''}
                </div>

                <div
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    color: '#92400e',
                    fontSize: 13.5,
                    fontWeight: 700,
                    marginBottom: 16,
                  }}
                >
                  🏆 Prize Pool: {selectedContest.prize_pool} &nbsp;•&nbsp; Entry:{' '}
                  {selectedContest.entry_fee > 0 ? `₹${selectedContest.entry_fee}` : 'FREE'}
                </div>

                {contestStage === 'lobby' && (
                  selectedContest.status !== 'live' ? (
                    <div style={{ padding: 14, borderRadius: 10, background: '#f1f5f9', color: '#475569', fontSize: 13.5 }}>
                      This contest is currently <strong>{selectedContest.status}</strong>. Check the final leaderboard on the right.
                    </div>
                  ) : (
                    <form onSubmit={handleRegisterAndStartContest} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {isAuthenticated && (
                        <div style={{ padding: '8px 12px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: 12.5, color: '#166534', fontWeight: 600 }}>
                          ✓ Signed in as {profileName || profileEmail} — details auto-filled for 1-tap entry!
                        </div>
                      )}
                      <div>
                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Full Name *</label>
                        <input
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Your full name"
                          style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13.5, boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Email Address *</label>
                        <input
                          required
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="you@example.com"
                          style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13.5, boxSizing: 'border-box' }}
                        />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <div>
                          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Phone (for prize contact)</label>
                          <input
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            placeholder="Optional"
                            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13.5, boxSizing: 'border-box' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>College / School / City</label>
                          <input
                            value={regInstitution}
                            onChange={(e) => setRegInstitution(e.target.value)}
                            placeholder="e.g. Pune / Jalgaon"
                            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13.5, boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>

                      <Button type="submit" disabled={paying || questions.length === 0}>
                        {paying
                          ? 'Opening Razorpay...'
                          : selectedContest.entry_fee > 0
                            ? `Pay ₹${selectedContest.entry_fee} & Start Contest`
                            : 'Register & Start 60s Contest →'}
                      </Button>
                      <small style={{ color: '#64748b', fontSize: 11.5 }}>
                        100% skill-based cyber safety quiz. 1 attempt per email. Ties broken by fastest completion time.
                      </small>
                    </form>
                  )
                )}

                {contestStage === 'playing' && questions[contestIdx] && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                          type="button"
                          onClick={() => setShowQuitConfirm(true)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 8,
                            border: '1px solid #fecaca',
                            background: '#fef2f2',
                            color: '#b91c1c',
                            fontSize: 12.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          ← Exit Contest
                        </button>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>
                          Question {contestIdx + 1} of {questions.length}
                        </span>
                      </div>
                      <span
                        style={{
                          padding: '5px 12px',
                          borderRadius: 999,
                          background: contestTimeLeft <= 15 ? '#fef2f2' : '#f1f5f9',
                          color: contestTimeLeft <= 15 ? '#dc2626' : '#0f172a',
                          fontWeight: 800,
                          fontSize: 13.5,
                        }}
                      >
                        ⏱️ {contestTimeLeft}s
                      </span>
                    </div>

                    <MockScamScreen question={questions[contestIdx]} />

                    {showQuitConfirm && (
                      <div
                        style={{
                          marginBottom: 14,
                          padding: 14,
                          borderRadius: 12,
                          background: '#fef2f2',
                          border: '1.5px solid #fca5a5',
                          color: '#7f1d1d',
                        }}
                      >
                        <div style={{ fontWeight: 800, fontSize: 13.5, marginBottom: 4 }}>
                          ⚠️ Are you sure you want to leave this contest?
                        </div>
                        <p style={{ margin: '0 0 10px', fontSize: 12.5, lineHeight: 1.45 }}>
                          To keep the prize leaderboard fair, exiting now will submit your current answers ({Object.keys(contestAnswers).length}/{questions.length} answered) as your final score, and you cannot restart this contest.
                        </p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <Button variant="primary" onClick={() => setShowQuitConfirm(false)}>
                            Continue Playing
                          </Button>
                          <button
                            type="button"
                            disabled={contestSubmitting}
                            onClick={() => {
                              setShowQuitConfirm(false);
                              submitContest(contestAnswers);
                            }}
                            style={{
                              padding: '8px 14px',
                              borderRadius: 10,
                              border: '1px solid #dc2626',
                              background: '#dc2626',
                              color: '#ffffff',
                              fontSize: 13,
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {contestSubmitting ? 'Submitting...' : 'Quit & Submit Current Score'}
                          </button>
                        </div>
                      </div>
                    )}
                    <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>{questions[contestIdx].prompt}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {questions[contestIdx].options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={contestSubmitting}
                          onClick={() => handlePickContestOption(questions[contestIdx].id, opt.id)}
                          style={{
                            textAlign: 'left',
                            padding: '12px 14px',
                            borderRadius: 10,
                            border: '1.5px solid #cbd5e1',
                            background: '#ffffff',
                            color: '#0f172a',
                            fontSize: 13.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          <strong style={{ color: '#0284c7', marginRight: 8 }}>{opt.id.toUpperCase()}.</strong>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {contestStage === 'submitted' && contestSubmission && (
                  <div>
                    <div
                      style={{
                        padding: 20,
                        borderRadius: 14,
                        background: 'linear-gradient(145deg, #071426, #0f294a)',
                        color: '#ffffff',
                        textAlign: 'center',
                        marginBottom: 16,
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#38bdf8' }}>OFFICIAL CONTEST ENTRY RECORDED</div>
                      <div style={{ fontSize: 44, fontWeight: 900, color: '#34d399', margin: '6px 0' }}>
                        Rank #{contestSubmission.rank}
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>
                        Score: {contestSubmission.graded.score}/{contestSubmission.graded.total} •{' '}
                        {(contestSubmission.entry.time_taken_ms / 1000).toFixed(1)}s
                      </div>
                      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <Button
                          variant="secondary"
                          onClick={() =>
                            downloadScoreCardPng({
                              score: contestSubmission.graded.score,
                              total: contestSubmission.graded.total,
                              tierTitle: contestSubmission.graded.tier.title,
                              tierBadge: contestSubmission.graded.tier.badge,
                              timeSeconds: (contestSubmission.entry.time_taken_ms / 1000).toFixed(1),
                              participantName: contestSubmission.entry.participant_name,
                              contestTitle: selectedContest.title,
                              sponsorName: selectedContest.sponsor_name,
                              rank: contestSubmission.rank,
                            })
                          }
                        >
                          Download Score Card (PNG)
                        </Button>
                        {contestSubmission.graded.certificateId && (
                          <Button
                            variant="primary"
                            onClick={() =>
                              downloadVerifiedCertificatePng({
                                participantName: contestSubmission.entry.participant_name,
                                score: contestSubmission.graded.score,
                                total: contestSubmission.graded.total,
                                contestTitle: selectedContest.title,
                                sponsorName: selectedContest.sponsor_name,
                                certificateId: contestSubmission.graded.certificateId,
                              })
                            }
                          >
                            🎓 Download Verified Certificate
                          </Button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {contestSubmission.graded.results.map((r, i) => (
                        <div
                          key={r.id}
                          style={{
                            padding: 10,
                            borderRadius: 10,
                            background: r.isCorrect ? '#f0fdf4' : '#fef2f2',
                            border: `1px solid ${r.isCorrect ? '#bbf7d0' : '#fecaca'}`,
                            fontSize: 12.5,
                          }}
                        >
                          <strong>
                            {r.isCorrect ? '✓' : '✕'} Q{i + 1} ({r.category}):
                          </strong>{' '}
                          {r.explanation}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Right: Live Auto-Refreshing Leaderboard */}
              <section className="card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8, flexWrap: 'wrap' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18 }}>🏆 Live Leaderboard</h3>
                    <small style={{ color: '#64748b' }}>
                      Ranked by Score → Fastest Time • Auto-updates
                    </small>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#0284c7' }}>
                      {selectedContest.participant_count || leaderboard.length} joined
                    </span>
                    <button
                      type="button"
                      onClick={() => setProjectorMode(true)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: '#0f172a',
                        color: '#ffffff',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      🖥️ Projector Mode
                    </button>
                  </div>
                </div>

                {leaderboard.length === 0 ? (
                  <div style={{ padding: 20, borderRadius: 12, background: '#f8fafc', textAlign: 'center', color: '#64748b', fontSize: 13.5 }}>
                    No entries yet. Be the first to complete the challenge and claim <strong>🥇 Rank #1</strong>!
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {leaderboard.map((row) => {
                      const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`;
                      return (
                        <div
                          key={row.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '10px 14px',
                            borderRadius: 10,
                            background: row.rank <= 3 ? '#fffbeb' : '#f8fafc',
                            border: row.rank === 1 ? '1.5px solid #f59e0b' : '1px solid #e2e8f0',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: row.rank <= 3 ? 20 : 13.5, fontWeight: 800, minWidth: 28 }}>
                              {medal}
                            </span>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{row.participant_name}</div>
                              <small style={{ color: '#64748b', fontSize: 12 }}>{row.institution}</small>
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#0f172a' }}>
                              {row.score}/{row.total_questions}
                            </div>
                            <small style={{ color: '#0284c7', fontWeight: 600 }}>
                              {(row.time_taken_ms / 1000).toFixed(1)}s
                            </small>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {/* Full-Screen Auditorium Projector Mode Overlay */}
      {projectorMode && selectedContest && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'linear-gradient(155deg, #071426 0%, #0d223f 100%)',
            color: '#ffffff',
            zIndex: 9999,
            padding: 32,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8', letterSpacing: '0.1em' }}>
                ● LIVE BOOTCAMP SCOREBOARD • AUTO-REFRESHING EVERY 5s
              </span>
              <h1 style={{ margin: '6px 0 4px', fontSize: 34, color: '#ffffff' }}>
                🏆 {selectedContest.title}
              </h1>
              <div style={{ fontSize: 16, color: '#fbbf24', fontWeight: 700 }}>
                Prize Pool: {selectedContest.prize_pool}
                {selectedContest.sponsor_name ? `  •  Powered by ${selectedContest.sponsor_name}` : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setProjectorMode(false)}
              style={{
                padding: '10px 18px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.25)',
                background: 'rgba(255,255,255,0.1)',
                color: '#ffffff',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ✕ Exit Projector Mode
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(260px, 0.8fr)', gap: 28, alignItems: 'start' }}>
            {/* Top 10 Live Podium */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {leaderboard.length === 0 ? (
                <div style={{ padding: 36, borderRadius: 16, background: 'rgba(255,255,255,0.06)', textAlign: 'center', fontSize: 18, color: '#cbd5e1' }}>
                  Waiting for the first participant to finish... Scan the QR code on the right to join!
                </div>
              ) : (
                leaderboard.slice(0, 10).map((row) => {
                  const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`;
                  return (
                    <div
                      key={row.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '14px 20px',
                        borderRadius: 14,
                        background: row.rank === 1 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.07)',
                        border: row.rank === 1 ? '2px solid #f59e0b' : '1px solid rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <span style={{ fontSize: row.rank <= 3 ? 28 : 20, fontWeight: 800, minWidth: 42 }}>{medal}</span>
                        <div>
                          <div style={{ fontSize: 20, fontWeight: 800, color: '#ffffff' }}>{row.participant_name}</div>
                          <div style={{ fontSize: 13.5, color: '#94a3b8' }}>{row.institution}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 24, fontWeight: 900, color: '#34d399' }}>
                          {row.score}/{row.total_questions}
                        </div>
                        <div style={{ fontSize: 14, color: '#38bdf8', fontWeight: 700 }}>
                          {(row.time_taken_ms / 1000).toFixed(2)}s
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Side QR Code & Join Instructions */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: 20,
                padding: 24,
                textAlign: 'center',
                border: '1px solid rgba(56, 189, 248, 0.35)',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8', marginBottom: 8 }}>
                SCAN TO JOIN NOW
              </div>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
                  `${window.location.origin}/challenge?code=${selectedContest.code}`
                )}`}
                alt={`Join ${selectedContest.code}`}
                width={230}
                height={230}
                style={{ borderRadius: 14, background: '#ffffff', padding: 8, marginBottom: 14 }}
              />
              <div style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 4 }}>Room Code</div>
              <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: '0.08em', color: '#fbbf24', marginBottom: 10 }}>
                {selectedContest.code}
              </div>
              <div style={{ fontSize: 14, color: '#94a3b8' }}>
                {selectedContest.participant_count || leaderboard.length} participants joined
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
