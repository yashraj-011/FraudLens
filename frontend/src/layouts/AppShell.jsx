import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Brand from '../components/common/Brand';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../context/IncidentContext';

const navItems = [
  { path: '/overview', label: 'Overview', icon: 'grid' },
  { path: '/report', label: 'Report an Incident', icon: 'plus' },
  { path: '/patterns', label: 'Explore Fraud Patterns', icon: 'nodes' },
  { path: '/matches', label: 'Similar Incidents', icon: 'match', dynamicBadge: true },
  { path: '/checker', label: 'Scam Checker', icon: 'search' },
  { path: '/trends', label: 'Fraud Trends', icon: 'chart' },
  { path: '/safety', label: 'Safety Center', icon: 'life' },
  { path: '/reports', label: 'My Reports', icon: 'file' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
];

export default function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated, isAdmin, profileName: authName, profileEmail, signOut } = useAuth();
  const { profileName: fallbackName, activeMatches, submittedReport } = useIncidents();
  const navigate = useNavigate();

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
          {navItems.slice(0, 6).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.dynamicBadge && matchesBadgeCount > 0 && <b>{matchesBadgeCount}</b>}
            </NavLink>
          ))}
        </div>

        <div className="nav-section nav-bottom">
          <span className="nav-label">Account</span>
          {navItems.slice(6).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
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
            <button className="icon-btn" aria-label="Notifications">
              <Icon name="bell" />
              <i />
            </button>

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
    </div>
  );
}

