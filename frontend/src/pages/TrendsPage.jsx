import React, { useEffect, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import DemoNotice from '../components/common/DemoNotice';
import Icon from '../components/common/Icon';
import { statsApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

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

  const maxVol = Math.max(...data.map((d) => d.volume), 10);
  const stepX = data.length > 1 ? 620 / (data.length - 1) : 620;
  const points = data.map((d, i) => [
    Math.round(i * stepX),
    Math.round(190 - (d.volume / maxVol) * 165),
  ]);
  const lineD = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const areaD = `${lineD} V210 H0 Z`;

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
          <linearGradient id="area-trends" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--cyan)" stopOpacity=".28" />
            <stop offset="1" stopColor="var(--cyan)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="grid-lines" d="M0 10H620M0 70H620M0 130H620M0 190H620" />
        <path className="area" d={areaD} fill="url(#area-trends)" />
        <path className="line" d={lineD} />
        <g>
          {points.map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="4" />
          ))}
        </g>
      </svg>
      <div className="x-labels">
        {data.map((d) => (
          <span key={d.month}>{d.month}</span>
        ))}
      </div>
    </div>
  );
}

function Bars({ methods }) {
  const list =
    methods && methods.length > 0
      ? methods.map((m) => [m.method, m.frequency])
      : [['No stage data yet', 0]];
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

export default function TrendsPage() {
  const { t } = useLanguage();
  const [range, setRange] = useState('Last 6 months');
  const [trends, setTrends] = useState(null);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([statsApi.getTrends(), statsApi.getOverview()]).then(([tRes, oRes]) => {
      if (!isMounted) return;
      if (tRes.status === 'fulfilled' && tRes.value?.data?.success) {
        setTrends(tRes.value.data.data);
      }
      if (oRes.status === 'fulfilled' && oRes.value?.data?.success) {
        setOverview(oRes.value.data.data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const categoryBars = trends?.category_bars || [];
  const platforms = trends?.platforms || [];
  const outcomes = trends?.outcomes || [];

  return (
    <>
      <PageHeader
        eyebrow="Live analytics"
        title={t('trends.title', 'Fraud trends & analytics')}
        description={t('trends.desc', 'Explore patterns across reported incidents.')}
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
            subtitle="Live distribution from reported incidents"
            action={range}
          />
          <div className="category-bars">
            {categoryBars.map((item, i) => (
              <div key={item.category}>
                <span>
                  <i>{i + 1}</i>
                  {item.category}
                </span>
                <em>
                  <b style={{ width: `${item.width}%` }} />
                </em>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Distribution */}
        <section className="panel">
          <PanelHead
            title="Platform distribution"
            subtitle="Platforms named in reported incidents"
          />
          <div className="platform-grid">
            {platforms.map((item, i) => (
              <div key={item.platform}>
                <span className={`platform-dot dot-${i}`} />
                <p>{item.platform}</p>
                <strong>{item.percentage}</strong>
              </div>
            ))}
          </div>
          <div className="stacked-bar">
            {platforms.map((item) => (
              <i key={item.platform} style={{ width: item.percentage }} />
            ))}
          </div>
        </section>
      </div>

      {/* Monthly Trends Large Chart */}
      <section className="panel trend-large">
        <PanelHead
          title="Monthly report trends"
          subtitle="Reported incident volume over the last 6 months"
          action="All categories"
        />
        <div className="chart-legend">
          <span>
            <i />
            Total reported incidents
          </span>
        </div>
        <LineChart trendData={overview?.monthly_trend} />
      </section>

      <div className="analytics-bottom">
        <section className="panel">
          <PanelHead
            title="Frequently reported stages & methods"
            subtitle="Occurrences across reported incidents"
          />
          <Bars methods={overview?.common_methods} />
        </section>

        <section className="panel">
          <PanelHead
            title="Common reported outcomes"
            subtitle="Based on financial loss and actions taken"
          />
          <div className="outcome-list">
            {outcomes.map((item) => (
              <div key={item.outcome}>
                <span>
                  <Icon name="check" size={14} />
                  {item.outcome}
                </span>
                <strong>{item.percentage}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
