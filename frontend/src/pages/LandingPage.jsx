import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from '../components/common/Brand';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';

const categories = [
  { name: 'UPI or Payment Fraud', icon: 'wallet', count: '284 sample reports' },
  { name: 'Investment Scam', icon: 'chart', count: '196 sample reports' },
  { name: 'Phishing or Malicious Link', icon: 'link', count: '167 sample reports' },
  { name: 'Online Shopping Fraud', icon: 'shopping', count: '124 sample reports' },
  { name: 'Job Scam', icon: 'briefcase', count: '98 sample reports' },
  { name: 'Sextortion or Online Blackmail', icon: 'phone', count: '76 sample reports' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="landing">
      {/* Navigation */}
      <header className="landing-nav">
        <Brand dark />
        <nav className="landing-links" aria-label="Public navigation">
          <Link to="/patterns">Pattern library</Link>
          <Link to="/safety">Safety center</Link>
          <Link to="/overview">Dashboard</Link>
          {isAuthenticated ? (
            <Link to="/reports">My reports</Link>
          ) : (
            <Link to="/login">Sign in</Link>
          )}
        </nav>
        <Button onClick={() => navigate('/report')} icon="arrow">
          Report an incident
        </Button>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="eyebrow light">
          <span className="pulse-dot" /> Fraud awareness & pattern analysis
        </div>
        <h1>
          Recognize the Pattern.<br />
          <span>Stop the Next Fraud.</span>
        </h1>
        <p>
          Learn from reported fraud experiences, discover recurring scam patterns, and find practical steps to protect yourself.
        </p>

        <div className="hero-actions">
          <Button onClick={() => navigate('/report')} icon="arrow">
            Report an Incident
          </Button>
          <Button onClick={() => navigate('/patterns')} variant="secondary">
            Explore Fraud Patterns
          </Button>
          <Button onClick={() => navigate('/safety')} variant="ghost">
            Check a Suspicious Situation
          </Button>
        </div>

        <div className="trust-row">
          <span><Icon name="lock" size={16} /> Anonymous reporting</span>
          <span><Icon name="shield" size={16} /> Privacy screened</span>
          <span><Icon name="nodes" size={16} /> Attribute-based matching</span>
        </div>

        {/* Hero Interactive Signal Preview */}
        <div className="hero-preview">
          <div className="preview-head">
            <span>Pattern signal overview</span>
            <span className="sample-pill">Demonstration data</span>
          </div>
          <div className="preview-grid">
            <div className="signal-card">
              <div className="signal-icon cyan">
                <Icon name="chart" />
              </div>
              <div>
                <small>Emerging pattern</small>
                <strong>Initial profit investment scams</strong>
                <p>Frequently includes blocked withdrawals</p>
              </div>
              <span className="trend">+18%</span>
            </div>

            <div className="signal-card">
              <div className="signal-icon blue">
                <Icon name="link" />
              </div>
              <div>
                <small>Common method</small>
                <strong>Payment links in messages</strong>
                <p>Reported across 3 platforms</p>
              </div>
              <span className="risk">High signal</span>
            </div>

            <div className="mini-journey">
              <span className="journey-label">Typical reported journey</span>
              <div className="journey-track">
                {['Contact', 'Trust', 'Payment', 'Blocked'].map((step, i) => (
                  <div key={step} className="journey-node">
                    <b>{i + 1}</b>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pattern Library Strip */}
      <section className="landing-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Pattern library</span>
            <h2>Fraud can take many forms</h2>
          </div>
          <button className="text-link" onClick={() => navigate('/patterns')}>
            Explore all patterns <Icon name="arrow" size={16} />
          </button>
        </div>

        <div className="category-strip">
          {categories.map((c) => (
            <button
              key={c.name}
              className="public-category"
              onClick={() => navigate('/patterns')}
            >
              <span>
                <Icon name={c.icon} />
              </span>
              <strong>{c.name}</strong>
              <small>{c.count}</small>
              <Icon name="chevron" size={16} />
            </button>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="center-heading">
          <span className="eyebrow">How it works</span>
          <h2>From experience to action</h2>
          <p>FraudLens transforms privacy-screened, user-reported details into practical pattern insights.</p>
        </div>

        <div className="steps-grid">
          {[
            ['01', 'Report', 'Share what happened using a guided form. Never include passwords, OTPs, or sensitive evidence.', 'file'],
            ['02', 'Match', 'Compare reported attributes and sequence patterns with similar anonymous experiences.', 'match'],
            ['03', 'Protect', 'Get situation-specific guidance, warning signs, and trusted reporting channels.', 'shield'],
          ].map(([n, title, text, icon]) => (
            <div className="how-card" key={title}>
              <span className="step-number">{n}</span>
              <div className="how-icon">
                <Icon name={icon} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy Banner */}
      <section className="privacy-banner">
        <div className="privacy-icon">
          <Icon name="lock" size={26} />
        </div>
        <div>
          <h3>Your story can help without exposing your identity.</h3>
          <p>
            Anonymous reporting is available. Public summaries are privacy-screened and never include contact details, account numbers, passwords, or intimate material.
          </p>
        </div>
        <Button variant="secondary" onClick={() => navigate('/report')}>
          Review privacy controls
        </Button>
      </section>

      {/* Footer */}
      <footer>
        <Brand dark />
        <p>
          <strong>Disclaimer:</strong> FraudLens is an independent cyber-fraud awareness and pattern-analysis platform, not an official government, police, or banking portal. All incident reports, similarity scores, and scam-checker results are generated from user-submitted reports that are not 100% verified or guaranteed to be true. This information is provided solely for awareness and pattern recognition—it does not constitute legal advice, official investigation, or proof of any allegation, and FraudLens cannot guarantee accuracy or financial recovery.
        </p>
        <span>
          For urgent cyber fraud help in India, call 1930 or visit cybercrime.gov.in ·{' '}
          <a href="/legal?tab=privacy" style={{ color: 'inherit', textDecoration: 'underline' }}>Privacy</a> ·{' '}
          <a href="/legal?tab=terms" style={{ color: 'inherit', textDecoration: 'underline' }}>Terms</a> ·{' '}
          <a href="/legal?tab=grievance" style={{ color: 'inherit', textDecoration: 'underline' }}>Grievance Officer</a>
        </span>
      </footer>
    </div>
  );
}

