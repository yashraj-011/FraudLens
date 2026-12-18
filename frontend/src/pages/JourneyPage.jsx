import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { knowledgeApi } from '../services/api';
import { useIncidents } from '../context/IncidentContext';
import { useLanguage } from '../context/LanguageContext';

const CATEGORY_OPTIONS = [
  'Investment Scam',
  'UPI or Payment Fraud',
  'Phishing',
  'Online Shopping Fraud',
  'Job Fraud',
  'Sextortion or Online Blackmail',
  'Identity Theft',
];

export default function JourneyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const inspectedIncident = location.state?.incident || null;
  const { submittedReport, userReports, selectReport, setActiveCategory } = useIncidents();

  const activeIncident = inspectedIncident || submittedReport;
  const activeRef = activeIncident?.public_reference || activeIncident?.id;
  const activeCat = activeIncident?.fraud_category || activeIncident?.category || 'Investment Scam';

  const [selectedCategory, setSelectedCategory] = useState(activeCat);
  const [selectedStageIndex, setSelectedStageIndex] = useState(0);
  const [journey, setJourney] = useState({
    title: 'How reported incidents unfold, stage by stage',
    subtitle: 'Loading live journey intelligence…',
    totalReports: 0,
    stages: [],
    quotes: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeCat) {
      setSelectedCategory(activeCat);
      setSelectedStageIndex(0);
    }
  }, [activeRef, activeCat]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    knowledgeApi
      .getJourney(selectedCategory)
      .then((res) => {
        if (isMounted && res.data?.success && res.data.data) {
          setJourney({
            title: res.data.data.title || `Typical progression for ${selectedCategory}`,
            subtitle: res.data.data.subtitle || '',
            totalReports: res.data.data.totalReports || 0,
            stages: res.data.data.stages || [],
            quotes: res.data.data.quotes || [],
          });
          setSelectedStageIndex(0);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  const stages = journey.stages || [];
  const currentStage = stages[selectedStageIndex] || stages[0] || null;
  const incidentStages = activeIncident?.stages || activeIncident?.fraud_journey_stages || [];

  const isStageInIncident = (stageName) => {
    if (!incidentStages.length || !stageName) return false;
    const key = stageName.toLowerCase().split(' ')[0];
    return incidentStages.some((s) => String(s).toLowerCase().includes(key));
  };

  return (
    <>
      <PageHeader
        eyebrow="Signature analysis"
        title={t('journey.title', 'Fraud journey mapping')}
        description={
          activeRef
            ? `Mapped for ${activeRef} (${activeCat})`
            : t('journey.desc', 'Explore how reported incidents unfold, stage by stage.')
        }
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {userReports.length > 0 && (
              <select
                className="admin-select"
                aria-label="Select report"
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
            <select
              className="admin-select"
              aria-label="Select fraud category"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedStageIndex(0);
              }}
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <Button
              variant="primary"
              onClick={() => {
                setActiveCategory(selectedCategory);
                navigate('/safety');
              }}
            >
              What should I do now?
            </Button>
          </div>
        }
      />

      {/* Inspected Incident Breakdown Card (when opened from Matches or My Reports) */}
      {activeIncident && (activeIncident.summary || activeIncident.sanitized_description) && (
        <section className="panel" style={{ padding: '16px 20px', marginBottom: 16, background: '#f8fafc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 14, color: 'var(--ink)' }}>Inspecting Report: {activeRef}</strong>
              <span className="flag">{activeCat}</span>
              {activeIncident.platform && <span className="flag" style={{ background: '#edf5ff', color: 'var(--blue)' }}>{activeIncident.platform}</span>}
            </div>
            {(activeIncident.outcome || activeIncident.loss_range) && (
              <span style={{ fontSize: 12, fontWeight: 600, color: '#7f6b48' }}>
                {activeIncident.outcome || activeIncident.loss_range}
              </span>
            )}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)', lineHeight: 1.6 }}>
            {activeIncident.summary || activeIncident.sanitized_description}
          </p>
        </section>
      )}

      <div className="journey-disclaimer">
        <Icon name="info" />
        <p>
          Incidents can follow different sequences. This map groups reported attributes for awareness and does not independently verify allegations.
        </p>
      </div>

      {/* Main Journey Timeline Panel */}
      <section className="journey-panel">
        <div className="journey-title">
          <span className="tag cyan">{selectedCategory}</span>
          <h2>{journey.title}</h2>
          <p>{journey.subtitle}</p>
        </div>

        {loading ? (
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Loading journey stages…</p>
        ) : (
          <>
            <div className="timeline-scroll">
              <div className="timeline">
                {stages.map((st, idx) => {
                  const matched = isStageInIncident(st.name);
                  const active = idx === selectedStageIndex;
                  return (
                    <button
                      type="button"
                      key={st.stageNumber || st.name}
                      className={`stage-node${active ? ' active' : ''}`}
                      onClick={() => setSelectedStageIndex(idx)}
                      style={{
                        borderColor: matched && !active ? '#1a7f4b' : undefined,
                      }}
                    >
                      <span>Stage {st.stageNumber || idx + 1}</span>
                      <strong>{st.name}</strong>
                      <small>{st.reportsCount} report{st.reportsCount === '1' ? '' : 's'}</small>
                      {matched && (
                        <small style={{ color: '#1a7f4b', fontWeight: 700, display: 'block', marginTop: 2 }}>
                          ✓ In this report
                        </small>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Stage Detail Card */}
            {currentStage && (
              <div className="stage-detail" style={{ marginTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                  <div>
                    <span className="flag">Stage {currentStage.stageNumber || selectedStageIndex + 1} of {stages.length}</span>
                    <h3 style={{ margin: '8px 0 4px', fontSize: 18 }}>{currentStage.name}</h3>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      variant="secondary"
                      disabled={selectedStageIndex === 0}
                      onClick={() => setSelectedStageIndex((i) => Math.max(0, i - 1))}
                    >
                      ← Prev
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={selectedStageIndex >= stages.length - 1}
                      onClick={() => setSelectedStageIndex((i) => Math.min(stages.length - 1, i + 1))}
                    >
                      Next →
                    </Button>
                  </div>
                </div>

                <p style={{ margin: '0 0 12px', lineHeight: 1.6, fontSize: 14 }}>{currentStage.description}</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                  <div style={{ padding: '12px 14px', borderRadius: 8, background: '#fff8e6', border: '1px solid #ffe29a' }}>
                    <strong style={{ display: 'block', fontSize: 12, color: '#7f6b48', marginBottom: 4 }}>⚠ Warning Sign</strong>
                    <span style={{ fontSize: 13 }}>{currentStage.warningSign}</span>
                  </div>
                  {currentStage.action && (
                    <div style={{ padding: '12px 14px', borderRadius: 8, background: '#eefaf3', border: '1px solid #b7ebc9' }}>
                      <strong style={{ display: 'block', fontSize: 12, color: '#1a7f4b', marginBottom: 4 }}>✓ How to break the chain here</strong>
                      <span style={{ fontSize: 13 }}>{currentStage.action}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Live Anonymized Snippets from This Category */}
      {journey.quotes.length > 0 && (
        <section className="panel" style={{ padding: '18px 22px', marginTop: 18 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Anonymized excerpts from {selectedCategory} reports</h3>
          <div className="example-grid">
            {journey.quotes.map((q, idx) => (
              <blockquote key={idx} style={{ margin: 0, padding: '12px 14px', borderRadius: 8, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.5, color: 'var(--ink)' }}>
                {q}
              </blockquote>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
