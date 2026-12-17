import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useIncidents } from '../context/IncidentContext';
import { knowledgeApi } from '../services/api';

const categories = [
  { name: 'UPI or Payment Fraud', icon: 'wallet' },
  { name: 'Investment Scam', icon: 'chart' },
  { name: 'Phishing or Malicious Link', icon: 'link' },
  { name: 'Online Shopping Fraud', icon: 'shopping' },
  { name: 'Job Scam', icon: 'briefcase' },
  { name: 'Sextortion or Online Blackmail', icon: 'phone' },
  { name: 'Identity Theft', icon: 'user' },
];

const URGENCY_OPTS = [
  { id: 'under2h', label: 'Just now (Under 2 hours)' },
  { id: 'today', label: 'Today (2–24 hours)' },
  { id: 'earlier', label: 'Earlier / Days ago' },
];

const OFFICIAL_BANK_HELPLINES = [
  { bank: 'SBI', number: '1800 1234 / 1800 2100' },
  { bank: 'HDFC Bank', number: '1800 1600 / 1800 2600' },
  { bank: 'ICICI Bank', number: '1800 1080' },
  { bank: 'Axis Bank', number: '1800 419 5959' },
  { bank: 'PNB', number: '1800 1800 / 1800 2021' },
  { bank: 'Kotak Mahindra', number: '1860 266 2666' },
];

function buildCallScript(category, report) {
  const amount = report?.loss_range && report.loss_range !== 'None' ? report.loss_range : '[Amount]';
  const platform = report?.platform || '[Platform / App]';
  const date = report?.incident_date || new Date().toISOString().split('T')[0];
  return `Hello, I am calling to report an urgent ${category} incident that occurred on ${date} via ${platform}. The approximate amount involved is ${amount}. I have my 12-digit UTR / transaction reference number and the suspect account/UPI details ready. Please log my complaint immediately, initiate a lien/debit-freeze on the beneficiary account under the 1930 CFCFRMS network, and provide me with the official Acknowledgement Number.`;
}

export default function SafetyPage() {
  const navigate = useNavigate();
  const { activeCategory, setActiveCategory, submittedReport } = useIncidents();
  const [selectedCategory, setSelectedCategory] = useState(
    submittedReport?.fraud_category || activeCategory || 'UPI or Payment Fraud'
  );
  const [urgency, setUrgency] = useState('under2h');
  const [playbook, setPlaybook] = useState({
    isFinancial: true,
    steps: [],
    doNot: [],
    evidenceToKeep: [],
    officialChannels: [],
  });
  const [completedSteps, setCompletedSteps] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fraudlens_safety_steps') || '{}');
    } catch {
      return {};
    }
  });
  const [scriptCopied, setScriptCopied] = useState(false);

  const callScript = buildCallScript(selectedCategory, submittedReport);

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(callScript);
      setScriptCopied(true);
      setTimeout(() => setScriptCopied(false), 2500);
    } catch {
      // Ignore clipboard errors
    }
  };

  useEffect(() => {
    let isMounted = true;
    knowledgeApi
      .getSafety(selectedCategory)
      .then((res) => {
        if (isMounted && res.data?.success && res.data.data) {
          setPlaybook({
            isFinancial: Boolean(res.data.data.isFinancial),
            steps: res.data.data.steps || [],
            doNot: res.data.data.doNot || [],
            evidenceToKeep: res.data.data.evidenceToKeep || [],
            officialChannels: res.data.data.officialChannels || [],
          });
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  const handleCategorySelect = (catName) => {
    setSelectedCategory(catName);
    setActiveCategory(catName);
  };

  const toggleStep = (order) => {
    const key = `${selectedCategory}:${order}`;
    setCompletedSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('fraudlens_safety_steps', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const doneCount = playbook.steps.filter((s) => completedSteps[`${selectedCategory}:${s.order}`]).length;
  const showGoldenHour = urgency === 'under2h' && playbook.isFinancial;

  return (
    <>
      <PageHeader
        eyebrow="Actionable crisis playbook"
        title="What should I do now?"
        description="Select your exact fraud type and timing for tailored, step-by-step emergency actions."
        actions={
          <Button variant="primary" onClick={() => navigate('/report')} icon="plus">
            Report an incident
          </Button>
        }
      />

      {/* Golden Hour Triage Bar */}
      <section className="panel" style={{ padding: '14px 18px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="alert" size={18} />
          <strong style={{ fontSize: 13 }}>When did this happen?</strong>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {URGENCY_OPTS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setUrgency(opt.id)}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                border: urgency === opt.id ? '1px solid var(--blue)' : '1px solid var(--border)',
                background: urgency === opt.id ? '#edf5ff' : '#fff',
                color: urgency === opt.id ? 'var(--blue)' : 'var(--ink)',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Golden Hour Alert Banner */}
      {showGoldenHour ? (
        <section
          style={{
            padding: '16px 20px',
            borderRadius: 12,
            background: '#fff0f1',
            border: '1px solid #f5c2c7',
            marginBottom: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: 240 }}>
            <strong style={{ color: '#c0392b', fontSize: 15, display: 'block', marginBottom: 4 }}>
              🚨 Golden Hour Alert — Act within the first 2 hours!
            </strong>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)', lineHeight: 1.5 }}>
              Calling <strong>1930</strong> immediately gives banks the highest chance of freezing the suspect account before funds are moved further. Keep your 12-digit UTR / transaction ID ready.
            </p>
          </div>
          <a
            href="tel:1930"
            className="btn btn-primary"
            style={{ background: '#c0392b', borderColor: '#c0392b', textDecoration: 'none', whiteSpace: 'nowrap' }}
          >
            📞 Call 1930 Now
          </a>
        </section>
      ) : (
        <section className="safety-hero">
          <div>
            <Icon name="life" size={28} />
          </div>
          <span>
            <strong>If you are in immediate physical danger</strong>
            <p>
              Prioritize your physical safety and contact local emergency services (112) or a trusted person. FraudLens provides structured guidance, not emergency response.
            </p>
          </span>
        </section>
      )}

      {/* Situation Picker */}
      <div className="situation-picker">
        <label>Choose your fraud situation</label>
        <div>
          {categories.map((c) => (
            <button
              key={c.name}
              className={selectedCategory === c.name ? 'active' : ''}
              onClick={() => handleCategorySelect(c.name)}
              type="button"
            >
              <Icon name={c.icon} />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Guidance Layout */}
      <div className="safety-layout">
        {/* Interactive Action Plan */}
        <section className="action-plan">
          <div className="action-head">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="tag cyan">{selectedCategory}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: doneCount === playbook.steps.length && playbook.steps.length > 0 ? '#1a7f4b' : 'var(--muted)' }}>
                {doneCount} / {playbook.steps.length} steps completed
              </span>
            </div>
            <h2>Tailored action plan</h2>
            <p>Tick off each step as you complete it.</p>
          </div>

          {playbook.steps.map((s) => {
            const checked = Boolean(completedSteps[`${selectedCategory}:${s.order}`]);
            return (
              <article
                key={s.title}
                onClick={() => toggleStep(s.order)}
                style={{
                  cursor: 'pointer',
                  opacity: checked ? 0.72 : 1,
                  borderColor: checked ? '#b7ebc9' : undefined,
                  background: checked ? '#f6fdf8' : undefined,
                }}
              >
                <span style={{ background: checked ? '#1a7f4b' : undefined, color: checked ? '#fff' : undefined }}>
                  {checked ? '✓' : s.order}
                </span>
                <div>
                  <h3 style={{ textDecoration: checked ? 'line-through' : 'none' }}>{s.title}</h3>
                  <p>{s.detail}</p>
                  {s.note && <small>{s.note}</small>}
                </div>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {}}
                  aria-label={`Mark "${s.title}" done`}
                  style={{ width: 18, height: 18, cursor: 'pointer', flexShrink: 0 }}
                />
              </article>
            );
          })}

          {/* What NOT to do */}
          {playbook.doNot.length > 0 && (
            <div style={{ marginTop: 18, padding: '16px 18px', borderRadius: 12, background: '#fff0f1', border: '1px solid #f5c2c7' }}>
              <strong style={{ display: 'block', color: '#c0392b', marginBottom: 8, fontSize: 14 }}>
                ✕ What NOT to do in {selectedCategory}
              </strong>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, fontSize: 13, color: 'var(--ink)' }}>
                {playbook.doNot.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Ready-to-read Call Script for 1930 / Bank */}
          <div style={{ marginTop: 16, padding: '16px 18px', borderRadius: 12, background: '#f8fafc', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 14, color: 'var(--ink)' }}>🗣️ What to say when calling 1930 or your bank</strong>
              <Button variant="secondary" onClick={handleCopyScript}>
                {scriptCopied ? '✓ Script copied' : 'Copy script'}
              </Button>
            </div>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--ink)', fontStyle: 'italic' }}>
              “{callScript}”
            </p>
          </div>
        </section>

        {/* Right Sidebar: Official Channels + Evidence Checklist */}
        <aside className="safety-aside" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="panel" style={{ padding: '18px 20px' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Official channels for {selectedCategory}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {playbook.officialChannels.map((ch) => (
                <a
                  key={ch.name}
                  href={ch.url || 'https://cybercrime.gov.in'}
                  target={ch.type === 'phone' ? undefined : '_blank'}
                  rel={ch.type === 'phone' ? undefined : 'noopener noreferrer'}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: ch.isPrimary ? '1px solid var(--blue)' : '1px solid var(--border)',
                    background: ch.isPrimary ? '#edf5ff' : '#fafbfd',
                    textDecoration: 'none',
                    color: 'var(--ink)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: 13, color: ch.isPrimary ? 'var(--blue)' : 'var(--ink)' }}>{ch.name}</strong>
                    <span className="flag" style={{ fontSize: 11 }}>{ch.contact}</span>
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>{ch.description}</p>
                </a>
              ))}
            </div>
          </div>

          {playbook.evidenceToKeep.length > 0 && (
            <div className="panel" style={{ padding: '18px 20px' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Evidence to preserve</h3>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, fontSize: 13, color: 'var(--ink)' }}>
                {playbook.evidenceToKeep.map((ev) => (
                  <li key={ev}>{ev}</li>
                ))}
              </ul>
            </div>
          )}

          {playbook.isFinancial && (
            <div className="panel" style={{ padding: '18px 20px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 15 }}>Verified Bank Fraud Helplines</h3>
              <p style={{ margin: '0 0 10px', fontSize: 11, color: 'var(--muted)' }}>
                Never search Google for bank numbers—use these official toll-free numbers or the number printed on your card.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {OFFICIAL_BANK_HELPLINES.map((b) => (
                  <div key={b.bank} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <strong>{b.bank}</strong>
                    <span style={{ fontFamily: 'monospace', color: 'var(--blue)' }}>{b.number}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="panel" style={{ padding: '18px 20px', background: '#f8fafc' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 14 }}>Need a formal complaint draft?</h3>
            <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
              Log your incident on FraudLens to generate a structured Police &amp; Bank Complaint Dossier with applicable IT Act &amp; BNS sections.
            </p>
            <Button variant="primary" onClick={() => navigate('/report')} style={{ width: '100%' }}>
              Log Incident &amp; Generate Dossier
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}
