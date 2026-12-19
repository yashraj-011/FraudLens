import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Brand from '../components/common/Brand';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../context/IncidentContext';
import { useLanguage } from '../context/LanguageContext';
import { incidentApi } from '../services/api';

const navItems = [
  { path: '/overview', label: 'Overview', key: 'nav.overview', icon: 'grid' },
  { path: '/report', label: 'Report an Incident', key: 'nav.report', icon: 'plus' },
  { path: '/patterns', label: 'Explore Fraud Patterns', key: 'nav.patterns', icon: 'nodes' },
  { path: '/matches', label: 'Similar Incidents', key: 'nav.matches', icon: 'match', dynamicBadge: true },
  { path: '/checker', label: 'Scam Checker', key: 'nav.checker', icon: 'search' },
  { path: '/trends', label: 'Fraud Trends', key: 'nav.trends', icon: 'chart' },
  { path: '/radar', label: 'India Scam Radar', key: 'nav.radar', icon: 'radar', pillBadge: 'LIVE' },
  { path: '/challenge', label: 'Scam Challenge', key: 'nav.challenge', icon: 'trophy', pillBadge: 'WIN' },
  { path: '/family', label: 'Family Protection', key: 'nav.family', icon: 'shield' },
  { path: '/safety', label: 'What Should I Do Now?', key: 'nav.safety', icon: 'life' },
  { path: '/sensitization', label: 'Cyber Safety Academy', key: 'nav.sensitization', icon: 'shield' },
  { path: '/reports', label: 'My Reports', key: 'nav.reports', icon: 'file' },
  { path: '/settings', label: 'Settings', key: 'nav.settings', icon: 'settings' },
  { path: '/legal', label: 'Legal & Compliance', key: 'nav.legal', icon: 'shield' },
];

export default function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [pendingAdminCount, setPendingAdminCount] = useState(0);
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentSaving, setConsentSaving] = useState(false);
  const notifRef = useRef(null);

  const { user, isAuthenticated, isAdmin, profileName: authName, profileEmail, updateProfile, signOut } = useAuth();
  const { profileName: fallbackName, activeMatches, submittedReport, userReports, selectReport } = useIncidents();
  const { lang, setLang, t, languages } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const needsTermsConsent =
    isAuthenticated &&
    Boolean(user) &&
    !user.user_metadata?.terms_accepted_at &&
    location.pathname !== '/legal';

  const handleAcceptTerms = async () => {
    if (!consentChecked) return;
    setConsentSaving(true);
    await updateProfile({ terms_accepted_at: new Date().toISOString() });
    setConsentSaving(false);
  };

  const readStorageKey = `fraudlens_read_notifs_${user?.id || 'guest'}`;
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(readStorageKey) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      setReadIds(JSON.parse(localStorage.getItem(readStorageKey) || '[]'));
    } catch {
      setReadIds([]);
    }
  }, [readStorageKey]);

  useEffect(() => {
    let alive = true;
    incidentApi
      .getAlerts()
      .then((res) => {
        if (alive && res.data?.success) setAlerts(res.data.data || []);
      })
      .catch(() => {});

    if (isAdmin) {
      incidentApi
        .getAdminQueue()
        .then((res) => {
          if (alive && res.data?.success) {
            const pending = (res.data.data || []).filter((q) => q.publicationStatus !== 'Public').length;
            setPendingAdminCount(pending);
          }
        })
        .catch(() => {});
    } else {
      setPendingAdminCount(0);
    }
    return () => {
      alive = false;
    };
  }, [isAdmin, notifOpen]);

  useEffect(() => {
    if (!notifOpen) return undefined;
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [notifOpen]);

  const notifications = [
    ...(isAdmin && pendingAdminCount > 0
      ? [
          {
            id: `admin-pending-${pendingAdminCount}`,
            kind: 'admin',
            badge: 'Admin',
            title: `${pendingAdminCount} report${pendingAdminCount === 1 ? '' : 's'} awaiting moderation`,
            body: 'Review, redact PII, or approve newly submitted incident reports.',
            action: () => navigate('/admin'),
          },
        ]
      : []),
    ...alerts.slice(0, 4).map((a) => ({
      id: `alert-${a.id}`,
      kind: 'alert',
      badge: a.severity === 'high' ? 'High Alert' : 'Surge Alert',
      title: a.title,
      body: a.message,
      action: () => navigate('/overview'),
    })),
    ...(userReports || []).slice(0, 3).map((r) => ({
      id: `report-${r.id}-${r.matches}`,
      kind: 'report',
      badge: r.cat,
      title: `${r.id} — Pattern analysis ready`,
      body: `${r.matches} similar incident${r.matches === '1' ? '' : 's'} matched. Click to view matches.`,
      action: async () => {
        await selectReport(r);
        navigate('/matches');
      },
    })),
  ];

  const readSet = new Set(readIds);
  const unreadCount = notifications.filter((n) => !readSet.has(n.id)).length;

  const markRead = (ids) => {
    const next = [...new Set([...readIds, ...ids])];
    setReadIds(next);
    try {
      localStorage.setItem(readStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const matchesBadgeCount = activeMatches?.matches?.length || submittedReport?.matches_count || 0;

  const displayName = isAuthenticated ? authName : fallbackName;

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/patterns?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const initials = displayName
    ? displayName
        .split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'GU';

  return (
    <div className="app-shell">
      {/* Mobile Backdrop */}
      <div
        className={`sidebar-backdrop ${drawerOpen ? 'show' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`}>
        <Brand />

        <div className="nav-section">
          <span className="nav-label">Workspace</span>
          {navItems.slice(0, 9).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name={item.icon} />
              <span>{t(item.key, item.label)}</span>
              {item.dynamicBadge && matchesBadgeCount > 0 && <b>{matchesBadgeCount}</b>}
              {item.pillBadge && (
                <b
                  style={{
                    background: item.pillBadge === 'WIN' ? '#d97706' : '#dc2626',
                    color: '#fff',
                    fontSize: 9.5,
                    letterSpacing: '0.04em',
                  }}
                >
                  {item.pillBadge}
                </b>
              )}
            </NavLink>
          ))}
        </div>

        <div className="nav-section nav-bottom">
          <span className="nav-label">Account</span>
          {navItems.slice(9).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name={item.icon} />
              <span>{t(item.key, item.label)}</span>
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name="shield" />
              <span>Admin Console</span>
            </NavLink>
          )}
        </div>

        <div className="sidebar-notice">
          <Icon name="shield" />
          <div>
            <strong>{isAuthenticated ? 'Authenticated session' : 'Guest browsing'}</strong>
            <p>{isAuthenticated ? 'Your reports and settings are synced to your account.' : 'Sign in to save reports and manage your account.'}</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="app-main">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
          >
            <Icon name="menu" />
          </button>

          <div className="global-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Global search"
              placeholder="Search patterns, reports, or safety guidance..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            <kbd>⌘ K</kbd>
          </div>

          <div className="top-actions">
            <select
              aria-label="Select language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              style={{
                height: 36,
                padding: '0 8px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: '#fff',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.short} · {l.label}
                </option>
              ))}
            </select>
            <div ref={notifRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((v) => !v)}
              >
                <Icon name="bell" />
                {unreadCount > 0 && <i />}
              </button>

              {notifOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    width: 'min(360px, 90vw)',
                    maxHeight: '70vh',
                    overflowY: 'auto',
                    background: '#fff',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    boxShadow: '0 18px 42px rgba(10, 20, 38, 0.16)',
                    zIndex: 100,
                  }}
                >
                  <div
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
                      Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                    </strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markRead(notifications.map((n) => n.id))}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'var(--blue)',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div style={{ padding: '24px 16px', textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>
                      You’re all caught up — no new alerts right now.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {notifications.map((n) => {
                        const unread = !readSet.has(n.id);
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={async () => {
                              markRead([n.id]);
                              setNotifOpen(false);
                              await n.action();
                            }}
                            style={{
                              textAlign: 'left',
                              border: 0,
                              borderBottom: '1px solid var(--border)',
                              background: unread ? '#f4f8ff' : '#fff',
                              padding: '12px 16px',
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
                              <span
                                className={n.kind === 'alert' ? 'flag danger' : 'flag'}
                                style={{ fontSize: 10, padding: '2px 7px' }}
                              >
                                {n.badge}
                              </span>
                              {unread && (
                                <span
                                  style={{
                                    width: 7,
                                    height: 7,
                                    borderRadius: '50%',
                                    background: 'var(--blue)',
                                    flexShrink: 0,
                                  }}
                                />
                              )}
                            </div>
                            <strong style={{ fontSize: 13, color: 'var(--ink)', lineHeight: 1.35 }}>
                              {n.title}
                            </strong>
                            <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.45 }}>
                              {n.body}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <button
                className="profile"
                onClick={() => navigate('/settings')}
                aria-label="User profile settings"
              >
                <span>{initials}</span>
                <div>
                  <strong>{displayName}</strong>
                  <small>{profileEmail || 'Verified account'}</small>
                </div>
                <Icon name="chevron" size={14} />
              </button>
            ) : (
              <button
                className="btn btn-primary"
                style={{ minHeight: 38, padding: '0 16px', fontSize: 13 }}
                onClick={() => navigate('/login')}
              >
                Sign in
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {/* One-time Terms & Privacy Consent Modal for first-time OAuth / unconsented users */}
      {needsTermsConsent && (
        <div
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
            style={{
              background: '#fff',
              borderRadius: 14,
              maxWidth: 460,
              width: '100%',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.3)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--ink)' }}>
                Welcome to FraudLens
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                Before continuing, please review and accept our Terms and Privacy Policy.
              </p>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1px solid var(--border)',
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: 'var(--ink)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  style={{ marginTop: 3, width: 16, height: 16, flexShrink: 0, cursor: 'pointer' }}
                />
                <span>
                  I agree to FraudLens's{' '}
                  <a href="/legal?tab=terms" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)', fontWeight: 600 }}>
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="/legal?tab=privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)', fontWeight: 600 }}>
                    Privacy Policy
                  </a>
                </span>
              </label>
            </div>
            <div style={{ padding: '14px 22px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSignOut}
                disabled={consentSaving}
              >
                Sign out
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAcceptTerms}
                disabled={!consentChecked || consentSaving}
                style={{ opacity: consentChecked ? 1 : 0.6 }}
              >
                {consentSaving ? 'Saving…' : 'Accept & Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

