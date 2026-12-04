import React, { useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import DemoNotice from '../components/common/DemoNotice';
import Icon from '../components/common/Icon';

function PanelHead({ title, subtitle, action }) {
  return (
    <div className="panel-head">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {action && (
        <button type="button">
          {action}
          <Icon name="chevron" size={14} />
        </button>
      )}
    </div>
  );
}

function LineChart() {
  const points = [[0, 160], [124, 132], [248, 105], [372, 78], [496, 66], [620, 36]];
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
          <linearGradient id="area-trends" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--cyan)" stopOpacity=".28" />
            <stop offset="1" stopColor="var(--cyan)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="grid-lines" d="M0 10H620M0 70H620M0 130H620M0 190H620" />
        <path
          className="area"
          d="M0 160 C60 145 85 150 124 132 S210 82 248 105 S330 120 372 78 S450 54 496 66 S570 25 620 36 V210H0Z"
          fill="url(#area-trends)"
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
        {['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </div>
  );
}

function Bars() {
  const barsData = [
    ['Urgent payment request', 86],
    ['Unknown messaging contact', 74],
    ['Suspicious external link', 62],
    ['Blocked withdrawal', 53],
    ['Impersonation', 41],
  ];

  return (
    <div className="bars">
      {barsData.map(([label, value]) => (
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

export default function TrendsPage() {
  const [range, setRange] = useState('Last 6 months');

  return (
    <>
      <PageHeader
        eyebrow="Sample analytics"
        title="Fraud trends & analytics"
        description="Explore patterns in demonstration records—not all fraud occurring in India."
        actions={
          <select
            className="header-select"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            <option>Last 6 months</option>
            <option>Last 12 months</option>
            <option>This month</option>
          </select>
        }
      />

      <DemoNotice />

      <div className="analytics-top">
        {/* Reports by Category */}
        <section className="panel">
          <PanelHead
            title="Reports by fraud category"
            subtitle="Fictional distribution"
            action={range}
          />
          <div className="category-bars">
            {[
              ['Payment / UPI', 284, 100],
              ['Investment scams', 221, 78],
              ['Phishing links', 186, 65],
              ['Online shopping', 143, 50],
              ['Job scams', 112, 39],
              ['Online blackmail', 76, 27],
            ].map(([l, n, w], i) => (
              <div key={l}>
                <span>
                  <i>{i + 1}</i>
                  {l}
                </span>
                <em>
                  <b style={{ width: `${w}%` }} />
                </em>
                <strong>{n}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Distribution */}
        <section className="panel">
          <PanelHead
            title="Platform distribution"
            subtitle="Platform named in sample reports"
          />
          <div className="platform-grid">
            {[
              ['WhatsApp', '34%'],
              ['Telegram', '21%'],
              ['Instagram', '17%'],
              ['Websites', '16%'],
              ['Other', '12%'],
            ].map(([x, n], i) => (
              <div key={x}>
                <span className={`platform-dot dot-${i}`} />
                <p>{x}</p>
                <strong>{n}</strong>
              </div>
            ))}
          </div>
          <div className="stacked-bar">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </section>
      </div>

      {/* Monthly Trends Large Chart */}
      <section className="panel trend-large">
        <PanelHead
          title="Monthly report trends"
          subtitle="Fictional sample volume by selected categories"
          action="All categories"
        />
        <div className="chart-legend">
          <span>
            <i />
            Financial fraud
          </span>
          <span>
            <i />
            Social engineering
          </span>
          <span>
            <i />
            Other incidents
          </span>
        </div>
        <LineChart />
      </section>

      <div className="analytics-bottom">
        <section className="panel">
          <PanelHead
            title="Frequently reported stages"
            subtitle="Occurrences across sample journeys"
          />
          <Bars />
        </section>

        <section className="panel">
          <PanelHead
            title="Common reported outcomes"
            subtitle="Sample records may include multiple outcomes"
          />
          <div className="outcome-list">
            {[
              ['Financial loss reported', '46%'],
              ['Account secured', '27%'],
              ['Reported to provider', '22%'],
              ['Contact stopped', '18%'],
              ['No payment made', '14%'],
            ].map(([x, n]) => (
              <div key={x}>
                <span>
                  <Icon name="check" size={14} />
                  {x}
                </span>
                <strong>{n}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

