import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import DemoNotice from '../components/common/DemoNotice';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import ComplaintDossierModal from '../components/complaint/ComplaintDossierModal';
import { useIncidents } from '../context/IncidentContext';
import { useLanguage } from '../context/LanguageContext';
import { incidentApi } from '../services/api';

const defaultIncidents = [
  {
    id: 'FL-240184',
    score: 91,
    category: 'Investment Scam',
    summary: 'Contacted through a messaging group with an offer to access exclusive stock tips. Small returns appeared before a larger deposit was requested.',
    stages: ['WhatsApp contact', 'Initial profits', 'More funds requested', 'Withdrawal blocked'],
    outcome: '₹48,000 reported loss',
    platform: 'WhatsApp',
  },
  {
    id: 'FL-240163',
    score: 87,
    category: 'Investment Scam',
    summary: 'A social media advertisement led to a trading dashboard that showed rapid gains but required a release fee before withdrawal.',
    stages: ['Social ad', 'Fake dashboard', 'Fees requested', 'Withdrawal blocked'],
    outcome: 'Reported to payment provider',
    platform: 'Instagram',
  },
  {
    id: 'FL-240109',
    score: 79,
    category: 'Investment Scam',
    summary: 'An unknown contact offered trading guidance and shared screenshots of returns. Communication stopped after a transfer.',
    stages: ['Unknown contact', 'Profit proof', 'Transfer made', 'Contact stopped'],
    outcome: '₹22,500 reported loss',
    platform: 'Telegram',
  },
];

export default function MatchesPage() {
  const navigate = useNavigate();
  const { submittedReport, activeMatches, userReports, selectReport } = useIncidents();
  const { t } = useLanguage();

  const [incidentsList, setIncidentsList] = useState(defaultIncidents);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('All platforms');
  const [selectedOutcome, setSelectedOutcome] = useState('Any outcome');
  const [selectedCategory, setSelectedCategory] = useState('All categories');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showDossierModal, setShowDossierModal] = useState(false);
  const [unlockTarget, setUnlockTarget] = useState(null);
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlockError, setUnlockError] = useState('');

  const handleUnlockPayment = async () => {
    if (!unlockTarget) return;
    setUnlockLoading(true);
    setUnlockError('');
    const isBundle = Array.isArray(unlockTarget.bundleRefs);
    const payload = isBundle
      ? { target_references: unlockTarget.bundleRefs }
      : { target_reference: unlockTarget.id };

    try {
      const orderRes = await incidentApi.createUnlockOrder(payload);
      const order = orderRes.data?.data;

      if (order?.mode === 'razorpay' && window.Razorpay && order.keyId) {
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'FraudLens',
          description: isBundle ? `Unlock All ${unlockTarget.bundleRefs.length} Matches` : `Unlock Full Report ${unlockTarget.id}`,
          order_id: order.orderId,
          handler: async (response) => {
            await incidentApi.verifyUnlockPayment({
              ...payload,
              mode: 'razorpay',
              ...response,
            });
            setUnlockTarget(null);
            if (submittedReport?.public_reference) {
              await selectReport({
                id: submittedReport.public_reference,
                cat: submittedReport.fraud_category,
                fullReport: submittedReport,
              });
            }
          },
        });
        rzp.open();
      } else {
        await incidentApi.verifyUnlockPayment({
          ...payload,
          mode: 'demo',
          razorpay_order_id: order?.orderId,
        });
        setUnlockTarget(null);
        if (submittedReport?.public_reference) {
          await selectReport({
            id: submittedReport.public_reference,
            cat: submittedReport.fraud_category,
            fullReport: submittedReport,
          });
        }
      }
    } catch (err) {
      setUnlockError(err.response?.data?.error || 'Payment failed. Please try again.');
    } finally {
      setUnlockLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    incidentApi
      .getAll({ limit: 50 })
      .then((res) => {
        if (isMounted && res.data.success && res.data.data.length > 0) {
          const apiIncidents = res.data.data.map((inc, i) => ({
            id: inc.public_reference,
            score: inc.similarity_score || (92 - i * 4),
            category: inc.fraud_category,
            summary: inc.sanitized_description,
            stages: inc.fraud_journey_stages || ['Contact', 'Offer', 'Payment', 'Blocked'],
            outcome: inc.loss_range !== 'None' ? `${inc.loss_range} reported loss` : 'No financial loss reported',
            platform: inc.platform,
          }));
          setIncidentsList(apiIncidents);
        }
      })
      .catch((err) => console.error(err));

    return () => {
      isMounted = false;
    };
  }, []);

  const hasSubmitted = !!submittedReport;
  const overallScore = activeMatches?.highest_similarity || (incidentsList.length > 0 ? incidentsList[0].score : 0);
  const submittedSummary = submittedReport?.sanitized_description || submittedReport?.description || '';
  const submittedCategory = submittedReport?.fraud_category || '';

  const matchingAttrs = activeMatches?.matching_attributes?.length
    ? activeMatches.matching_attributes
    : [];

  const differingAttrs = activeMatches?.differing_attributes?.length
    ? activeMatches.differing_attributes
    : [];

  // Use personalized matches when a report has been submitted, otherwise show browsable community examples
  const sourceIncidents = hasSubmitted && activeMatches?.matches?.length
    ? activeMatches.matches
    : incidentsList;

  // Filtering
  const filtered = sourceIncidents.filter((item) => {
    if (selectedPlatform !== 'All platforms' && item.platform !== selectedPlatform) return false;
    if (selectedCategory !== 'All categories' && item.category !== selectedCategory) return false;
    if (selectedOutcome === 'Financial loss' && item.outcome.includes('No financial loss')) return false;
    if (selectedOutcome === 'No payment made' && !item.outcome.includes('No financial loss')) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    }
    return true;
  }).sort((a, b) => (sortOrder === 'desc' ? b.score - a.score : a.score - b.score));

  return (
    <>
      <PageHeader
        eyebrow="Attribute-based analysis"
        title={t('matches.title', 'Similar incidents')}
        description={t('matches.desc', 'Compare your reported journey with privacy-screened examples.')}
        actions={
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            {userReports.length > 0 && (
              <select
                className="admin-select"
                aria-label="Select submitted report"
                value={submittedReport?.public_reference || ''}
                onChange={(e) => {
                  const chosen = userReports.find((r) => r.id === e.target.value);
                  if (chosen) selectReport(chosen);
                }}
              >
                {userReports.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} · {r.cat}
                  </option>
                ))}
              </select>
            )}
            {hasSubmitted && (
              <Button variant="primary" onClick={() => setShowDossierModal(true)} icon="printer">
                Export Complaint Dossier
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate('/journey')}>
              View journey map
            </Button>
          </div>
        }
      />

      <DemoNotice />

      {/* Match Summary Panel */}
      {hasSubmitted ? (
        <section className="match-summary panel">
          <div className="score-ring">
            <strong>{overallScore}%</strong>
            <span>
              Illustrative
              <br />
              similarity
            </span>
          </div>

          <div className="summary-main">
            <span className="tag blue">{submittedCategory}</span>
            <h2>Your submitted incident</h2>
            <blockquote>{submittedSummary}</blockquote>

            <div className="attribute-groups">
              <div>
                <strong>Matching attributes</strong>
                {matchingAttrs.length > 0 ? (
                  matchingAttrs.map((x) => (
                    <span key={x}>
                      <Icon name="check" size={13} />
                      {x}
                    </span>
                  ))
                ) : (
                  <span><Icon name="check" size={13} /> Category & platform match</span>
                )}
              </div>

              <div>
                <strong>Differing attributes</strong>
                {differingAttrs.length > 0 ? (
                  differingAttrs.map((diff) => (
                    <span className="diff" key={diff}>
                      {diff}
                    </span>
                  ))
                ) : (
                  <span className="diff">No major differences</span>
                )}
              </div>
            </div>
          </div>

          <div className="how-score">
            <Icon name="info" />
            <strong>How is this calculated?</strong>
            <p>
              The score compares reported category, platform, sequence, methods, and outcome. It is not a probability that fraud occurred.
            </p>
          </div>
        </section>
      ) : (
        <section className="panel" style={{ padding: '24px 28px', marginBottom: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--cyan-soft)', color: 'var(--blue)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Icon name="match" size={24} />
            </div>
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: 17 }}>No incident submitted in this session yet</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                Submit an incident report to run personalized similarity matching, or browse community fraud examples below.
              </p>
            </div>
          </div>
          <Button onClick={() => navigate('/report')} icon="plus">
            Report an incident
          </Button>
        </section>
      )}

      {/* Filters Bar */}
      <div className="filter-bar">
        <div>
          <Icon name="search" />
          <input
            placeholder="Search within similar incidents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="All categories">All categories</option>
          <option value="Investment Scam">Investment Scam</option>
          <option value="UPI or Payment Fraud">UPI or Payment Fraud</option>
          <option value="Phishing or Malicious Link">Phishing or Malicious Link</option>
          <option value="Online Shopping Fraud">Online Shopping Fraud</option>
          <option value="Job Scam">Job Scam</option>
          <option value="Sextortion or Online Blackmail">Sextortion or Online Blackmail</option>
        </select>

        <select
          value={selectedPlatform}
          onChange={(e) => setSelectedPlatform(e.target.value)}
        >
          <option value="All platforms">All platforms</option>
          <option value="WhatsApp">WhatsApp</option>
          <option value="Instagram">Instagram</option>
          <option value="Telegram">Telegram</option>
          <option value="Website">Website</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={selectedOutcome}
          onChange={(e) => setSelectedOutcome(e.target.value)}
        >
          <option value="Any outcome">Any outcome</option>
          <option value="Financial loss">Financial loss reported</option>
          <option value="No payment made">No payment made</option>
        </select>
      </div>

      {/* Results Count & Sort */}
      <div className="results-head">
        <span>
          <strong>{filtered.length} {hasSubmitted ? 'incident matches' : 'community incident examples'}</strong>
          {hasSubmitted ? ' · Sorted by reported similarity' : ' · Submit a report to compute similarity scores'}
        </span>
        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
        >
          {sortOrder === 'desc' ? 'Most similar' : 'Least similar'} <Icon name="chevron" size={14} />
        </button>
      </div>

      {/* Incident List */}
      <div className="incident-list">
        {filtered.map((item, index) => (
          <article className="incident-card" key={item.id}>
            <div className="incident-score">
              {hasSubmitted ? (
                <>
                  <div>
                    <strong>{item.score}%</strong>
                    <span>similarity</span>
                  </div>
                  <small>Attribute match</small>
                </>
              ) : (
                <>
                  <div>
                    <strong>{item.id.replace('FL-', '#')}</strong>
                    <span>example</span>
                  </div>
                  <small>Community data</small>
                </>
              )}
            </div>

            <div className="incident-content">
              <div className="incident-meta">
                <span>{item.id}</span>
                <span className="tag blue">{item.category}</span>
                <span>
                  <Icon name="phone" size={13} /> {item.platform}
                </span>
                {hasSubmitted && !item.isLocked && (
                  <span style={{ padding: '2px 8px', borderRadius: 999, background: '#eefaf3', color: '#1a7f4b', fontSize: 11, fontWeight: 700 }}>
                    Unlocked ✓
                  </span>
                )}
              </div>
              <p>{item.summary}</p>
              <strong className="stage-label">Reported stages</strong>
              <div className="stage-chips">
                {item.stages.map((s, i) => (
                  <span key={s}>
                    <b>{i + 1}</b>
                    {s}
                  </span>
                ))}
              </div>
              <div className="outcome">
                <span>Reported outcome</span>
                <strong>{item.outcome}</strong>
              </div>
              {item.isLocked && (
                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: '#fff8e6',
                    border: '1px solid #ffe29a',
                    fontSize: 12,
                    color: '#7f6b48',
                  }}
                >
                  🔒 Preview only — Unlock full narrative, all stages, and outcome for <strong>₹49</strong>.
                </div>
              )}
            </div>

            {item.isLocked ? (
              <Button variant="primary" onClick={() => setUnlockTarget(item)}>
                Unlock Full Report (₹49)
              </Button>
            ) : (
              <Button
                variant={index === 0 ? 'primary' : 'secondary'}
                onClick={() => navigate('/journey', { state: { incident: item } })}
              >
                View incident <Icon name="arrow" size={15} />
              </Button>
            )}
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="empty-state">
            <Icon name="search" size={28} />
            <h3>No matching incidents found</h3>
            <p>Try clearing filters or adjusting your search term.</p>
          </div>
        )}
      </div>

      {/* Unlock Report Payment Modal */}
      {unlockTarget && (
        <div
          onClick={() => setUnlockTarget(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(10, 20, 38, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: 14,
              maxWidth: 440,
              width: '100%',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>Unlock Full Similar Report</h2>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                  {unlockTarget.id} · {unlockTarget.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUnlockTarget(null)}
                aria-label="Close"
                style={{ border: 0, background: 'transparent', fontSize: 22, cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: '18px 20px' }}>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--ink)', lineHeight: 1.5 }}>
                Unlock the complete incident narrative, all reported fraud stages, financial outcome details, and full journey map.
              </p>
              <div style={{ padding: '12px 14px', borderRadius: 8, background: '#f8fafc', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>
                  {Array.isArray(unlockTarget.bundleRefs) ? `Bundle (${unlockTarget.bundleRefs.length} reports)` : 'One-time unlock fee'}
                </span>
                <strong style={{ fontSize: 18, color: 'var(--blue)' }}>
                  {Array.isArray(unlockTarget.bundleRefs) ? '₹99' : '₹49'}
                </strong>
              </div>
              {unlockError && <p style={{ color: '#c0392b', fontSize: 12, marginTop: 10 }}>{unlockError}</p>}
            </div>
            <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setUnlockTarget(null)} disabled={unlockLoading}>Cancel</Button>
              <Button variant="primary" onClick={handleUnlockPayment} disabled={unlockLoading}>
                {unlockLoading ? 'Processing…' : Array.isArray(unlockTarget.bundleRefs) ? 'Pay ₹99 & Unlock All' : 'Pay ₹49 & Unlock'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Complaint Dossier Modal */}
      <ComplaintDossierModal
        incident={submittedReport || {
          public_reference: 'FL-25-X7K9',
          fraud_category: 'Investment Scam',
          title: 'Trading offer with blocked withdrawal',
          platform: 'WhatsApp',
          loss_range: '₹48,000',
          incident_date: '2024-10-14',
          description: 'Contacted through WhatsApp group promising guaranteed returns on stock options. Initial small profit was credited to build trust. When withdrawal of full capital was attempted, suspect demanded extra 20% release fee.',
          actions_taken: 'Reported to bank and 1930 helpline.',
        }}
        isOpen={showDossierModal}
        onClose={() => setShowDossierModal(false)}
      />
    </>
  );
}

