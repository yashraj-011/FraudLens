import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { knowledgeApi } from '../services/api';

const defaultPatterns = [
  ['Initial-profit investment loop', 'Investment Scam', 'A small apparent return builds trust before larger deposits and withdrawal barriers.', 'Initial returns', 'Blocked withdrawal', 'chart', 'Financial'],
  ['Urgent account verification link', 'Phishing', 'Messages create urgency and direct people to a lookalike login or payment page.', 'Urgency', 'External link', 'link', 'Account access'],
  ['Remote job task deposits', 'Job Scam', 'Simple paid tasks lead to requests for deposits to unlock higher-value assignments.', 'Easy earnings', 'Advance fee', 'briefcase', 'Financial'],
  ['Marketplace seller payment request', 'Online Shopping Fraud', 'A buyer or seller moves payment outside the marketplace protection flow.', 'Off-platform contact', 'Payment link', 'shopping', 'Financial'],
  ['Video-call exposure threat', 'Online Blackmail', 'An alleged recording is used to demand immediate and repeated payments.', 'Threats', 'Repeated demand', 'phone', 'Online blackmail'],
  ['Payment app collect request', 'UPI or Payment Fraud', 'A collect request is described as a way to receive a refund or prize.', 'Collect request', 'False refund', 'wallet', 'Financial'],
];

const filterCategories = [
  'All patterns',
  'Financial',
  'Social engineering',
  'Account access',
  'Online blackmail',
];

export default function PatternsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [activeFilter, setActiveFilter] = useState('All patterns');
  const [patterns, setPatterns] = useState(defaultPatterns);

  useEffect(() => {
    let isMounted = true;
    knowledgeApi
      .getPatterns()
      .then((res) => {
        if (isMounted && res.data.success && res.data.data.length > 0) {
          const apiPatterns = res.data.data.map((p) => [
            p.title,
            p.category,
            p.description,
            p.warnings[0] || 'Warning sign',
            p.warnings[1] || 'Risk factor',
            p.icon,
            p.category.includes('Investment') || p.category.includes('Payment') || p.category.includes('Job') || p.category.includes('Shopping')
              ? 'Financial'
              : p.category.includes('Blackmail')
              ? 'Online blackmail'
              : 'Account access',
          ]);
          setPatterns(apiPatterns);
        }
      })
      .catch((err) => console.error(err));

    return () => {
      isMounted = false;
    };
  }, []);

  const shown = patterns.filter((p) => {
    const matchesFilter =
      activeFilter === 'All patterns' || p[6] === activeFilter || (activeFilter === 'Social engineering' && (p[1].includes('Phishing') || p[1].includes('Blackmail')));

    const matchesQuery = p.join(' ').toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <>
      <PageHeader
        eyebrow="Pattern library"
        title="Explore fraud patterns"
        description="Learn recurring techniques, warning signs, and protective actions from real pattern intelligence."
      />

      <div className="library-search">
        <Icon name="search" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by technique, platform, or warning sign..."
        />
        <Button>Search patterns</Button>
      </div>

      <div className="filter-chips">
        {filterCategories.map((x) => (
          <button
            className={activeFilter === x ? 'active' : ''}
            key={x}
            onClick={() => setActiveFilter(x)}
            type="button"
          >
            {x}
          </button>
        ))}
      </div>

      <div className="pattern-layout">
        <div className="pattern-list">
          {shown.map((p, i) => (
            <article className="pattern-card" key={p[0]}>
              <div className="pattern-icon">
                <Icon name={p[5]} />
              </div>
              <div>
                <span className="tag blue">{p[1]}</span>
                <h2>{p[0]}</h2>
                <p>{p[2]}</p>
                <div className="warning-tags">
                  <span>
                    <Icon name="alert" size={13} />
                    {p[3]}
                  </span>
                  <span>
                    <Icon name="alert" size={13} />
                    {p[4]}
                  </span>
                </div>
                <footer>
                  <span>{28 - i * 3} related sample incidents</span>
                  <Button
                    variant="secondary"
                    onClick={() => navigate(i === 0 ? '/journey' : '/safety')}
                  >
                    Explore pattern <Icon name="arrow" size={14} />
                  </Button>
                </footer>
              </div>
            </article>
          ))}

          {shown.length === 0 && (
            <div className="empty-state">
              <Icon name="search" size={28} />
              <h3>No patterns found</h3>
              <p>Try a broader technique, platform, or category keyword.</p>
            </div>
          )}
        </div>

        <aside className="library-aside">
          <h3>Common warning signs</h3>
          {[
            'Guaranteed or unusually high returns',
            'Pressure to act or pay immediately',
            'Requests to move off a trusted platform',
            'Payment required to release funds',
            'Unexpected links or account verification',
          ].map((x, i) => (
            <div key={x}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <p>{x}</p>
            </div>
          ))}
          <Button variant="secondary" onClick={() => navigate('/safety')}>
            Open Safety Center
          </Button>
        </aside>
      </div>
    </>
  );
}

