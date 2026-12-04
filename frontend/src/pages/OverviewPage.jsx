import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import DemoNotice from '../components/common/DemoNotice';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useIncidents } from '../context/IncidentContext';
import { statsApi } from '../services/api';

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

function LineChart({ trendData }) {
  const points = [[0, 160], [124, 132], [248, 105], [372, 78], [496, 66], [620, 36]];
  const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  return (
    <div className="line-chart">
      <div className="y-labels">
        <span>300</span>
        <span>200</span>
        <span>100</span>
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
        <path
          className="area"
          d="M0 160 C60 145 85 150 124 132 S210 82 248 105 S330 120 372 78 S450 54 496 66 S570 25 620 36 V210H0Z"
        />
        <path
          className="line"
          d="M0 160 C60 145 85 150 124 132 S210 82 248 105 S330 120 372 78 S450 54 496 66 S570 25 620 36"
        />
        <g>
          {points.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" />
          ))}
        </g>
      </svg>
      <div className="x-labels">
        {months.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ total = '1,247' }) {
  const legendItems = [
    ['Payment / UPI', '28%', 'blue'],
    ['Investment', '22%', 'cyan'],
    ['Phishing', '18%', 'purple'],
    ['Shopping', '14%', 'gold'],
    ['Other', '18%', 'gray'],
  ];

  return (
    <div className="donut-wrap">
      <div className="donut">
        <div>
          <strong>{total}</strong>
          <span>Total sample</span>
        </div>
      </div>
      <div className="legend">
        {legendItems.map(([l, v, c]) => (
          <div key={l}>
            <i className={c} />
            <span>{l}</span>
            <b>{v}</b>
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

  const list = methods || defaultMethods;

  return (
    <div className="bars">
      {list.map(([label, value]) => (
        <div className="bar-row" key={label}>
          <div>
            <span>{label}</span>
            <b>{value}</b>
          </div>
          <i>
            <em style={{ width: `${value}%` }} />
          </i>
        </div>
      ))}
    </div>
  );
}

export default function OverviewPage() {
  const navigate = useNavigate();
  const { profileName } = useIncidents();
  const [stats, setStats] = useState(null);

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
    return () => {
      isMounted = false;
    };
  }, []);

  const totalReported = stats?.kpis?.total_reported || '1,247';
  const financialFraud = stats?.kpis?.financial_fraud || '684';
  const similarPatterns = stats?.kpis?.similar_patterns || '36';
  const reportsThisMonth = stats?.kpis?.reports_this_month || '128';

  const firstName = profileName.split(' ')[0] || 'Arjun';

  return (
    <>
      <PageHeader
        eyebrow={`Good morning, ${firstName}`}
        title="Fraud intelligence overview"
        description="Monitor user-reported patterns and identify recurring warning signs."
        actions={
          <Button onClick={() => navigate('/report')} icon="plus">
            Report an incident
          </Button>
        }
      />

      <DemoNotice />

      {/* KPI Cards */}
      <div className="stat-grid">
        {[
          ['Total reported incidents', totalReported, '+12.4%', 'file'],
          ['Financial fraud reports', financialFraud, '54.8% of sample', 'wallet'],
          ['Similar patterns identified', similarPatterns, '5 emerging', 'nodes'],
          ['Reports this month', reportsThisMonth, '+8.2%', 'chart'],
        ].map(([label, value, delta, icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>
                {label}
                <small>Sample data</small>
              </span>
              <i>
                <Icon name={icon} />
              </i>
            </div>
            <strong>{value}</strong>
            <p>
              <b>{delta}</b> vs previous sample period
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
          <LineChart />
        </section>

        <section className="panel">
          <PanelHead
            title="Reports by category"
            subtitle="Share of sample reports"
            action="All categories"
            onAction={() => navigate('/patterns')}
          />
          <DonutChart total={totalReported} />
        </section>

        <section className="panel">
          <PanelHead
            title="Common reported methods"
            subtitle="Frequency in sample incidents"
            action="Explore"
            onAction={() => navigate('/patterns')}
          />
          <Bars />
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
              onClick={() => navigate('/journey')}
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

