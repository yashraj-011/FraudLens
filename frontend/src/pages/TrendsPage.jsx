import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import DemoNotice from '../components/common/DemoNotice';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { statsApi, videoApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const VIDEO_CATEGORIES = [
  'All',
  'Investment Scam',
  'UPI Fraud',
  'Phishing',
  'Digital Arrest / KYC',
  'Job Fraud',
  'Online Blackmail',
];

function PanelHead({ title, subtitle, action, onAction }) {
  return (
    <div className="panel-head">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {action && (
        <button type="button" onClick={onAction}>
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
          <linearGradient id="area-trends" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--cyan)" stopOpacity=".28" />
            <stop offset="1" stopColor="var(--cyan)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="grid-lines" d="M0 10H620M0 70H620M0 130H620M0 190H620" />
        <path className="area" d={areaD} fill="url(#area-trends)" />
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
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [range, setRange] = useState('Last 6 months');

  const cycleRange = () => {
    const order = ['Last 6 months', 'Last 12 months', 'This month'];
    setRange(order[(order.indexOf(range) + 1) % order.length]);
  };
  const [trends, setTrends] = useState(null);
  const [overview, setOverview] = useState(null);
  const [videoCat, setVideoCat] = useState('All');
  const [videoData, setVideoData] = useState({ videos: [], youtubeConfigured: false });
  const [videosLoading, setVideosLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const rangeKey = range === 'This month' ? '1m' : range === 'Last 12 months' ? '12m' : '6m';
    Promise.allSettled([statsApi.getTrends(rangeKey), statsApi.getOverview(rangeKey)]).then(([tRes, oRes]) => {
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
  }, [range]);

  useEffect(() => {
    let isMounted = true;
    setVideosLoading(true);
    videoApi
      .getTrending(videoCat)
      .then((res) => {
        if (isMounted && res.data?.success) {
          setVideoData(res.data.data || { videos: [], youtubeConfigured: false });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setVideosLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [videoCat]);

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

      {/* Trending Fraud Videos (Hybrid: Admin Pinned + Auto YouTube) */}
      <section className="panel" style={{ padding: '20px 22px', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>Trending Fraud Videos</h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Watch curated &amp; trending cyber-fraud awareness alerts so you recognise active scams early.
            </p>
          </div>
          <span className="flag" style={{ background: videoData.youtubeConfigured ? '#eefaf3' : '#edf5ff', color: videoData.youtubeConfigured ? '#1a7f4b' : 'var(--blue)' }}>
            {videoData.youtubeConfigured ? '● Live YouTube + Curated' : '● Admin Curated'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {VIDEO_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setVideoCat(cat)}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                border: videoCat === cat ? '1px solid var(--blue)' : '1px solid var(--border)',
                background: videoCat === cat ? '#edf5ff' : '#fff',
                color: videoCat === cat ? 'var(--blue)' : 'var(--ink)',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {videosLoading ? (
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Loading trending fraud videos…</p>
        ) : videoData.videos.length === 0 ? (
          <div style={{ padding: '20px', borderRadius: 10, background: '#f8fafc', border: '1px dashed var(--border)', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              No trending videos in this category yet. Admins can pin videos from the <strong>Admin Console → Trending Videos</strong> tab, or add <code>YOUTUBE_API_KEY</code> in backend environment to auto-fetch trending YouTube scam alerts.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {videoData.videos.map((v) => (
              <article
                key={v.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  overflow: 'hidden',
                  background: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  onClick={() => setActiveVideo(v)}
                  style={{ position: 'relative', aspectRatio: '16 / 9', background: '#0b192c', cursor: 'pointer', overflow: 'hidden' }}
                >
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'grid',
                      placeItems: 'center',
                      background: 'rgba(10, 20, 38, 0.28)',
                    }}
                  >
                    <span
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.94)',
                        color: 'var(--blue)',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 18,
                        fontWeight: 800,
                        boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
                      }}
                    >
                      ▶
                    </span>
                  </div>
                </div>
                <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="flag" style={{ fontSize: 11 }}>{v.category}</span>
                    <span
                      className="flag"
                      style={{
                        fontSize: 10,
                        background: v.source === 'admin_pinned' ? '#edf5ff' : '#fff0f1',
                        color: v.source === 'admin_pinned' ? 'var(--blue)' : '#c0392b',
                      }}
                    >
                      {v.source === 'admin_pinned' ? '★ Pinned' : '🔥 Trending'}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 14, lineHeight: 1.4, color: 'var(--ink)' }}>{v.title}</h3>
                  <small style={{ color: 'var(--muted)', fontSize: 12 }}>{v.channel_name}</small>
                  {v.description && (
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {v.description}
                    </p>
                  )}
                  <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                    <Button variant="secondary" onClick={() => setActiveVideo(v)} style={{ width: '100%' }}>
                      ▶ Watch Video
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Embedded YouTube Player Modal */}
      {activeVideo && (
        <div
          onClick={() => setActiveVideo(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(10, 20, 38, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: 14,
              maxWidth: 780,
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
            }}
          >
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 15, color: 'var(--ink)' }}>{activeVideo.title}</h3>
                <small style={{ color: 'var(--muted)' }}>{activeVideo.channel_name} · {activeVideo.category}</small>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video"
                style={{ border: 0, background: 'transparent', fontSize: 22, cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <div style={{ position: 'relative', aspectRatio: '16 / 9', background: '#000' }}>
              <iframe
                title={activeVideo.title}
                src={`https://www.youtube.com/embed/${activeVideo.youtube_id}?autoplay=1&rel=0`}
                style={{ width: '100%', height: '100%', border: 0 }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div style={{ padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <a href={activeVideo.youtube_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--blue)' }}>
                Open on YouTube ↗
              </a>
              <Button variant="secondary" onClick={() => setActiveVideo(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      <div className="analytics-top">
        {/* Reports by Category */}
        <section className="panel">
          <PanelHead
            title="Reports by fraud category"
            subtitle={`Live distribution (${range.toLowerCase()})`}
            action={range}
            onAction={cycleRange}
          />
          <div className="category-bars">
            {categoryBars.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0' }}>
                No reports recorded in {range.toLowerCase()}.
              </p>
            ) : (
              categoryBars.map((item, i) => (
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
              ))
            )}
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
          subtitle={`Reported incident volume (${range.toLowerCase()})`}
          action="Explore patterns"
          onAction={() => navigate('/patterns')}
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
