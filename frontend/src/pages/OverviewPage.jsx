import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import DemoNotice from '../components/common/DemoNotice';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { statsApi, incidentApi, challengeApi } from '../services/api';

function PanelHead({ title, subtitle, action, onAction }) {
  return (
    <div className="panel-head">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {action && (
        <button onClick={onAction} type="button">
          {action}
          <Icon name="chevron" size={14} />
        </button>
      )}
    </div>
  );
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const DONUT_HEX = {
  blue: '#1668e3',
  cyan: '#0ea5c6',
  purple: '#7c5dfa',
  gold: '#e69f24',
  gray: '#94a3b8',
};

function LineChart({ trendData }) {
  const data =
    trendData && trendData.length > 0
      ? trendData
      : [
          { month: 'Oct', volume: 0 },
          { month: 'Nov', volume: 0 },
          { month: 'Dec', volume: 0 },
          { month: 'Jan', volume: 0 },
          { month: 'Feb', volume: 0 },
          { month: 'Mar', volume: 0 },
        ];
  const rawMax = Math.max(...data.map((d) => d.volume), 1);
  const maxVol = Math.max(Math.ceil(rawMax / 5) * 5, 5);
  const stepX = data.length > 1 ? 580 / (data.length - 1) : 580;
  const points = data.map((d, i) => [
    Math.round(20 + i * stepX),
    Math.round(190 - (d.volume / maxVol) * 165),
    d,
  ]);
  const lineD = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const areaD = `${lineD} L${points[points.length - 1][0]} 190 L${points[0][0]} 190 Z`;

  return (
    <div className="line-chart">
      <div className="y-labels">
        <span>{maxVol}</span>
        <span>{Math.round(maxVol * 0.66)}</span>
        <span>{Math.round(maxVol * 0.33)}</span>
        <span>0</span>
      </div>
      <svg viewBox="0 0 620 210" preserveAspectRatio="none">
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--cyan)" stopOpacity=".28" />
            <stop offset="1" stopColor="var(--cyan)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="grid-lines" d="M0 10H620M0 70H620M0 130H620M0 190H620" />
        <path className="area" d={areaD} />
        <path className="line" d={lineD} />
        <g>
          {points.map(([x, y, d], idx) => (
            <circle key={idx} cx={x} cy={y} r="5">
              <title>{`${d.month}: ${d.volume} reports`}</title>
            </circle>
          ))}
        </g>
      </svg>
      <div className="x-labels">
        {data.map((d) => (
          <span key={d.month} title={`${d.volume} reports`}>
            {d.month} ({d.volume})
          </span>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ total = '0', categories }) {
  const items =
    categories && categories.length > 0
      ? categories
      : [{ label: 'No reports yet', percentage: 100, color: 'gray' }];

  let acc = 0;
  const stops = items.map((c) => {
    const start = acc;
    acc += Number(c.percentage) || 0;
    const hex = DONUT_HEX[c.color] || DONUT_HEX.blue;
    return `${hex} ${start}% ${Math.min(acc, 100)}%`;
  });
  const gradient = `conic-gradient(${stops.join(', ')})`;

  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: gradient }}>
        <div>
          <strong>{total}</strong>
          <span>Total reports</span>
        </div>
      </div>
      <div className="legend">
        {items.map((c) => (
          <div key={c.label}>
            <i className={c.color || 'blue'} />
            <span>{c.label}</span>
            <b>{c.percentage}%</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function Bars({ methods }) {
  const defaultMethods = [
    ['Urgent payment request', 86],
    ['Unknown messaging contact', 74],
    ['Suspicious external link', 62],
    ['Blocked withdrawal', 53],
    ['Impersonation', 41],
  ];

  const list =
    methods && methods.length > 0
      ? methods.map((m) => [m.method, m.frequency])
      : defaultMethods;
  const maxVal = Math.max(...list.map(([, v]) => v), 1);

  return (
    <div className="bars">
      {list.map(([label, value]) => (
        <div className="bar-row" key={label}>
          <div>
            <span>{label}</span>
            <b>{value}</b>
          </div>
          <i>
            <em style={{ width: `${Math.round((value / maxVal) * 100)}%` }} />
          </i>
        </div>
      ))}
    </div>
  );
}

export default function OverviewPage() {
  const navigate = useNavigate();
  const { profileName, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [liveContest, setLiveContest] = useState(null);

  useEffect(() => {
    let isMounted = true;
    statsApi
      .getOverview()
      .then((res) => {
        if (isMounted && res.data.success) {
          setStats(res.data.data);
        }
      })
      .catch((err) => console.error(err));

    incidentApi
      .getAlerts()
      .then((res) => {
        if (isMounted && res.data.success) {
          setAlerts(res.data.data || []);
        }
      })
      .catch(() => {});

    challengeApi
      .listContests()
      .then((res) => {
        if (isMounted && res.data?.success) {
          const open = (res.data.data || []).find((c) => c.status === 'live');
          if (open) setLiveContest(open);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const totalReported = stats?.kpis?.total_reported ?? '0';
  const financialFraud = stats?.kpis?.financial_fraud ?? '0';
  const similarPatterns = stats?.kpis?.similar_patterns ?? '0';
  const reportsThisMonth = stats?.kpis?.reports_this_month ?? '0';

  const totalNum = parseInt(String(totalReported).replace(/,/g, ''), 10) || 0;
  const finNum = parseInt(String(financialFraud).replace(/,/g, ''), 10) || 0;
  const finPct = totalNum > 0 ? Math.round((finNum / totalNum) * 100) : 0;

  const firstName = isAuthenticated ? (profileName?.split(' ')[0] || 'there') : 'there';
  const greeting = getTimeGreeting();

  return (
    <>
      <PageHeader
        eyebrow={`${greeting}, ${firstName}`}
        title={t('overview.title', 'Fraud intelligence overview')}
        description={t('overview.desc', 'Monitor user-reported patterns and identify recurring warning signs.')}
        actions={
          <Button onClick={() => navigate('/report')} icon="plus">
            {t('overview.cta', 'Report an incident')}
          </Button>
        }
      />

      <DemoNotice />

      {liveContest && (
        <div
          style={{
            marginBottom: 18,
            padding: '14px 18px',
            borderRadius: 14,
            background: 'linear-gradient(135deg, #0f294a 0%, #164e63 100%)',
            color: '#ffffff',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                padding: '2px 8px',
                borderRadius: 999,
                background: '#d97706',
                color: '#ffffff',
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: '0.06em',
                marginBottom: 5,
              }}
            >
              🏆 LIVE CONTEST OPEN
            </span>
            <div style={{ fontSize: 15.5, fontWeight: 800 }}>{liveContest.title}</div>
            <div style={{ fontSize: 12.5, color: '#cbd5e1', marginTop: 2 }}>
              Prize Pool: <strong style={{ color: '#fbbf24' }}>{liveContest.prize_pool}</strong> • Entry:{' '}
              <strong>{liveContest.entry_fee > 0 ? `₹${liveContest.entry_fee}` : 'FREE'}</strong> • 60-second skill challenge
            </div>
          </div>
          <Button onClick={() => navigate(`/challenge?code=${encodeURIComponent(liveContest.code)}`)} icon="arrow">
            Join Contest Now
          </Button>
        </div>
      )}

      {alerts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          {alerts.map((alert) => (
            <div
              key={alert.id}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
                padding: '14px 16px',
                borderRadius: 10,
                background: alert.severity === 'high' ? '#fff2f2' : '#fff8e6',
                border: `1px solid ${alert.severity === 'high' ? '#f5c2c7' : '#ffe29a'}`,
              }}
            >
              <Icon name="alert" size={18} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <strong style={{ fontSize: 14, color: 'var(--ink)' }}>{alert.title}</strong>
                  <span className={alert.severity === 'high' ? 'flag danger' : 'flag'}>{alert.severity || 'high'}</span>
                  <span className="flag">{alert.category}</span>
                  {alert.region && <span style={{ fontSize: 12, color: 'var(--muted)' }}>{alert.region}</span>}
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)', lineHeight: 1.5 }}>{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KPI Cards */}
      <div className="stat-grid">
        {[
          [t('overview.kpi.total', 'Total reported incidents'), totalReported, 'Live database total', 'file'],
          [t('overview.kpi.financial', 'Financial fraud reports'), financialFraud, `${finPct}% of all reports`, 'wallet'],
          [t('overview.kpi.patterns', 'Similar patterns identified'), similarPatterns, 'Active fraud categories', 'nodes'],
          [t('overview.kpi.month', 'Reports this month'), reportsThisMonth, 'Current calendar month', 'chart'],
        ].map(([label, value, delta, icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>
                {label}
                <small>Live data</small>
              </span>
              <i>
                <Icon name={icon} />
              </i>
            </div>
            <strong>{value}</strong>
            <p>
              <b>{delta}</b>
            </p>
          </div>
        ))}
      </div>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <PanelHead
            title="Report trends over time"
            subtitle="Monthly fictional report volume"
            action="Last 6 months"
            onAction={() => navigate('/trends')}
          />
          <LineChart trendData={stats?.monthly_trend} />
        </section>

        <section className="panel">
          <PanelHead
            title="Reports by category"
            subtitle="Share of sample reports"
            action="All categories"
            onAction={() => navigate('/patterns')}
          />
          <DonutChart total={totalReported} categories={stats?.category_distribution} />
        </section>

        <section className="panel">
          <PanelHead
            title="Common reported methods"
            subtitle="Frequency in sample incidents"
            action="Explore"
            onAction={() => navigate('/patterns')}
          />
          <Bars methods={stats?.common_methods} />
        </section>

        <section className="panel recent-panel">
          <PanelHead
            title="Recently reported patterns"
            subtitle="Privacy-screened sample summaries"
            action="View all"
            onAction={() => navigate('/matches')}
          />
          {[
            {
              id: 'FL-240184',
              platform: 'WhatsApp',
              matching: 16,
              title: 'Initial returns used to build investment trust',
              severity: 'Emerging',
            },
            {
              id: 'FL-240163',
              platform: 'Instagram',
              matching: 13,
              title: 'Payment links shared through messaging apps',
              severity: 'Frequent',
            },
            {
              id: 'FL-240109',
              platform: 'Telegram',
              matching: 10,
              title: 'Video-call threats followed by money demands',
              severity: 'Monitor',
            },
          ].map((item, i) => (
            <button
              className="recent-row"
              key={item.id}
              onClick={() => navigate('/journey', { state: { incident: { id: item.id, category: i === 2 ? 'Sextortion or Online Blackmail' : i === 1 ? 'Phishing' : 'Investment Scam' } } })}
              type="button"
            >
              <span className={`severity severity-${i}`}>{item.severity}</span>
              <div>
                <strong>{item.title}</strong>
                <small>
                  {item.platform} · {item.matching} matching sample reports
                </small>
              </div>
              <Icon name="chevron" size={17} />
            </button>
          ))}
        </section>
      </div>

      {/* Emerging Patterns Panel */}
      <section className="panel emerging">
        <PanelHead
          title="Emerging patterns"
          subtitle="Signals generated from recurring reported attributes"
          action="Sample analysis"
          onAction={() => navigate('/trends')}
        />
        <div className="emerging-grid">
          {[
            [
              'Investment scams involving initial profits',
              'A small apparent return is shown before larger deposits are encouraged.',
              '18 reports',
              'chart',
            ],
            [
              'Fake payment links in messaging platforms',
              'Urgency and account verification are used to prompt link clicks.',
              '14 reports',
              'link',
            ],
            [
              'Video-call threats and repeated demands',
              'Alleged recordings are used to pressure targets into multiple payments.',
              '11 reports',
              'phone',
            ],
          ].map(([title, text, count, icon]) => (
            <article key={title}>
              <i>
                <Icon name={icon} />
              </i>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
                <span>{count} in the sample set</span>
              </div>
            </article>
          ))}
        </div>
        <p className="analysis-note">
          <Icon name="info" size={15} /> Pattern matches indicate similar reported characteristics. They do not verify an allegation or prove wrongdoing.
        </p>
      </section>
    </>
  );
}

