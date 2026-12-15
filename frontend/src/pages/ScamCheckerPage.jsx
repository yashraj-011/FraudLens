import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { incidentApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const EXAMPLES = [
  'WhatsApp',
  'Telegram',
  'Instagram',
  'UPI',
];

export default function ScamCheckerPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const runCheck = async (valueToCheck) => {
    const q = (valueToCheck ?? query).trim();
    if (q.length < 3) {
      setError('Please enter at least 3 characters (UPI ID, phone number, URL, or handle).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await incidentApi.checkIdentifier(q);
      if (res.data?.success) {
        setResult(res.data.data);
      } else {
        setError(res.data?.error || 'Could not check identifier.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to check identifier. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCheck();
  };

  const riskConfig = {
    High: {
      bg: '#fff0f1',
      border: '#f5c2c7',
      color: '#c0392b',
      title: 'High Risk — Multiple Fraud Reports Found',
      desc: 'This identifier appears in 3 or more reported incidents. Do not send money or share OTPs.',
    },
    Medium: {
      bg: '#fff8e6',
      border: '#ffe29a',
      color: '#a27629',
      title: 'Caution — Reported in Fraud Database',
      desc: 'This identifier appears in 1–2 reported incidents. Verify independently before proceeding.',
    },
    None: {
      bg: '#eefaf3',
      border: '#b7ebc9',
      color: '#1a7f4b',
      title: 'No Matching Reports Found',
      desc: 'No user-submitted reports currently match this identifier. Still verify before transferring funds.',
    },
  };

  const verdict = result ? riskConfig[result.riskLevel] || riskConfig.None : null;

  return (
    <>
      <PageHeader
        eyebrow="Pre-transaction verification"
        title={t('checker.title', 'Scam Checker')}
        description={t('checker.desc', 'Check a suspect UPI ID, phone number, website URL, or social handle against reported fraud incidents.')}
        actions={
          <Button variant="secondary" onClick={() => navigate('/report')} icon="plus">
            Report an incident
          </Button>
        }
      />

      <section className="panel" style={{ padding: '22px 24px', marginBottom: 18 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter UPI ID (e.g. name@okaxis), phone number, URL, or handle…"
            style={{ flex: 1, minWidth: 240, height: 42 }}
          />
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Checking…' : t('checker.btn', 'Check identifier')}
          </Button>
        </form>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Try keywords:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setQuery(ex);
                runCheck(ex);
              }}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: '#f8fafc',
                fontSize: 12,
                cursor: 'pointer',
                color: 'var(--ink)',
              }}
            >
              {ex}
            </button>
          ))}
        </div>

        {error && (
          <p style={{ margin: '12px 0 0', fontSize: 13, color: '#c0392b' }}>{error}</p>
        )}
      </section>

      {result && verdict && (
        <>
          <section
            style={{
              padding: '18px 20px',
              borderRadius: 12,
              background: verdict.bg,
              border: `1px solid ${verdict.border}`,
              marginBottom: 18,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Icon name={result.riskLevel === 'None' ? 'shield' : 'alert'} size={18} />
                  <strong style={{ fontSize: 16, color: verdict.color }}>{verdict.title}</strong>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)' }}>{verdict.desc}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: verdict.color }}>{result.matchCount}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  {result.identifierType} · matches
                </div>
              </div>
            </div>

            {(result.categories.length > 0 || result.platforms.length > 0) && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                {result.categories.map((c) => (
                  <span key={c} className="flag">{c}</span>
                ))}
                {result.platforms.map((p) => (
                  <span key={p} className="flag" style={{ background: '#edf5ff', color: 'var(--blue)' }}>{p}</span>
                ))}
              </div>
            )}
          </section>

          {result.recentMatches.length > 0 && (
            <section className="panel reports-table">
              <div className="table-head">
                <span>Reference</span>
                <span>Category</span>
                <span>Platform</span>
                <span>Reported Loss</span>
                <span>Date</span>
              </div>
              {result.recentMatches.map((m) => (
                <div className="table-row" key={m.public_reference}>
                  <span>
                    <b>{m.public_reference}</b>
                    <small style={{ display: 'block', color: 'var(--muted)' }}>{m.title}</small>
                  </span>
                  <span>{m.fraud_category}</span>
                  <span>{m.platform}</span>
                  <span>{m.loss_range}</span>
                  <span>{m.incident_date}</span>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      <div className="admin-note" style={{ marginTop: 18 }}>
        <Icon name="alert" />
        <p>
          If you have already transferred money to a suspicious account, call <strong>1930</strong> immediately or report at{' '}
          <strong>cybercrime.gov.in</strong>.
        </p>
      </div>
    </>
  );
}
