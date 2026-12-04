import React, { useEffect, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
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

export default function SafetyPage() {
  const { activeCategory, setActiveCategory } = useIncidents();
  const [selectedCategory, setSelectedCategory] = useState(activeCategory || 'Investment Scam');
  const [steps, setSteps] = useState([]);

  useEffect(() => {
    let isMounted = true;
    knowledgeApi
      .getSafety(selectedCategory)
      .then((res) => {
        if (isMounted && res.data.success && res.data.data.steps) {
          setSteps(res.data.data.steps);
        }
      })
      .catch(() => {
        // Fallback default
        const isBlackmail = selectedCategory.includes('Sextortion') || selectedCategory.includes('Blackmail');
        setSteps(
          isBlackmail
            ? [
                { order: 1, title: 'Do not send money under pressure', detail: 'A payment does not guarantee that threats or demands will stop.' },
                { order: 2, title: 'Preserve relevant records', detail: 'Keep messages, usernames, profile links, and threat details without sharing intimate media.' },
                { order: 3, title: 'Secure your accounts', detail: 'Change compromised passwords, enable two-factor authentication, and review privacy settings.' },
                { order: 4, title: 'Report and seek support', detail: 'Report abusive accounts to the platform and contact appropriate cybercrime authorities.' },
              ]
            : [
                { order: 1, title: 'Contact your bank or payment provider', detail: 'Ask whether the payment can be paused, recalled, or flagged. Use official contact channels.', note: 'Have your transaction reference and approximate time ready—never share an OTP.' },
                { order: 2, title: 'Preserve relevant records', detail: 'Keep transaction IDs, dates, messages, profile links, and screenshots that do not expose credentials.' },
                { order: 3, title: 'Secure affected accounts', detail: 'Change passwords from a trusted device and enable two-factor authentication where available.' },
                { order: 4, title: 'Report through official channels', detail: 'In India, consider helpline 1930 or the National Cyber Crime Reporting Portal (cybercrime.gov.in).' },
              ]
        );
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  const handleCategorySelect = (catName) => {
    setSelectedCategory(catName);
    setActiveCategory(catName);
  };

  const isBlackmail = selectedCategory.includes('Sextortion') || selectedCategory.includes('Blackmail');

  return (
    <>
      <PageHeader
        eyebrow="Actionable guidance"
        title="What should I do now?"
        description="Choose your situation for practical, category-specific next steps."
      />

      {/* Emergency Notice Hero */}
      <section className="safety-hero">
        <div>
          <Icon name="life" size={28} />
        </div>
        <span>
          <strong>If you are in immediate danger</strong>
          <p>
            Prioritize your physical safety and contact local emergency services or a trusted person. FraudLens provides general guidance, not emergency response.
          </p>
        </span>
      </section>

      {/* Situation Picker */}
      <div className="situation-picker">
        <label>Choose your situation</label>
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
        {/* Action Plan */}
        <section className="action-plan">
          <div className="action-head">
            <span className="tag cyan">{selectedCategory}</span>
            <h2>Recommended actions</h2>
            <p>Start with the first step you can safely complete.</p>
          </div>

          {steps.map((s, i) => (
            <article key={s.title}>
              <span>{i + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.detail}</p>
                {s.note && <small>{s.note}</small>}
              </div>
              <Icon name="check" />
            </article>
          ))}
        </section>

        {/* Official Channels Sidebar */}
        <aside className="official-channels">
          <span className="eyebrow">Official reporting channels</span>
          <h2>India resources</h2>
          <p>These channels are separate from FraudLens. Verify official URLs and numbers before sharing information.</p>

          <a href="tel:1930" className="channel primary">
            <Icon name="phone" />
            <span>
              <small>Financial cyber fraud helpline</small>
              <strong>1930</strong>
              <p>Consider calling promptly for recent financial fraud.</p>
            </span>
          </a>

          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="channel"
          >
            <Icon name="shield" />
            <span>
              <small>Online reporting</small>
              <strong>National Cyber Crime Reporting Portal</strong>
              <p>cybercrime.gov.in</p>
            </span>
          </a>

          <div className="channel">
            <Icon name="user" />
            <span>
              <small>Platform action</small>
              <strong>Report the abusive account</strong>
              <p>Use the platform’s official in-app reporting flow.</p>
            </span>
          </div>

          <div className="official-note">
            <Icon name="info" />
            <p>
              General safety guidance is not legal advice and does not replace instructions from banks or public authorities.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

