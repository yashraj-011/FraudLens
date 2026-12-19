import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { incidentApi, videoApi, sensitizationApi, radarApi, challengeApi } from '../services/api';

// ─── Toast helper ────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);
  return { toasts, show };
}

// ─── Severity badge ───────────────────────────────────────────────
function SeverityBadge({ level }) {
  const map = { high: 'danger', medium: 'warn', low: 'ready' };
  return <span className={`flag ${map[level] || 'flag'}`}>{level || 'high'}</span>;
}

// ─── Inspect / Redact modal ───────────────────────────────────────
function InspectModal({ item, onClose, onSave, onDelete, onHide }) {
  const [text, setText] = useState(item?.sanitized_description || item?.description || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!item) return null;

  const handleSave = async (pubStatus, verStatus) => {
    setSaving(true);
    await onSave(item.id, { publication_status: pubStatus, verification_status: verStatus, sanitized_description: text });
    setSaving(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet admin-inspect-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Inspect & Redact — {item.id}</h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
              {item.category} · {item.platform || '—'} · {item.incident_date || '—'}
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="dossier-modal-body" style={{ padding: '16px 20px', overflowY: 'auto', maxHeight: '55vh' }}>
          <div className="admin-inspect-meta">
            <span><b>Loss range:</b> {item.loss_range || '—'}</span>
            <span><b>Status:</b> {item.publicationStatus}</span>
            <span><b>Redaction:</b> {item.redactionStatus}</span>
            <span className={item.isDanger ? 'flag danger' : 'flag'}>{item.flags}</span>
          </div>

          <label style={{ display: 'block', marginTop: 14, fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
            Sanitized description (edit to redact PII)
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            style={{
              width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid var(--border)',
              borderRadius: 8, fontSize: 13, lineHeight: 1.6, resize: 'vertical',
              fontFamily: 'inherit', color: 'var(--ink)', background: '#fafafa',
              boxSizing: 'border-box',
            }}
            placeholder="Sanitized description shown publicly…"
          />
          <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
            Edited text is passed through the automatic PII filter before saving.
          </p>
        </div>

        <div className="modal-footer" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant="primary"
            disabled={saving}
            onClick={() => handleSave('published', 'screened')}
          >
            {saving ? 'Saving…' : '✓ Save & Publish'}
          </Button>
          <Button
            variant="secondary"
            disabled={saving}
            onClick={() => handleSave('rejected', 'review_needed')}
          >
            Reject & Hide
          </Button>
          <Button
            variant="secondary"
            disabled={saving}
            onClick={() => { onHide(item.id); onClose(); }}
          >
            Hide (keep pending)
          </Button>
          <Button
            variant="secondary"
            style={{ marginLeft: 'auto', color: 'var(--danger, #c0392b)' }}
            disabled={saving}
            onClick={() => { if (window.confirm(`Delete incident ${item.id}? This cannot be undone.`)) { onDelete(item.id); onClose(); } }}
          >
            🗑 Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main AdminPage ───────────────────────────────────────────────
const TABS = ['Moderation Queue', 'Surge Alerts', 'Audit Log', 'Trending Videos', 'Cyber Safety Academy', 'Radar Sightings', 'Bootcamp Contests'];
const STATUS_OPTS = ['All', 'Pending', 'Review needed', 'Public', 'Hidden', 'Rejected'];
const CATEGORY_OPTS = ['All categories', 'Investment Scam', 'Online Shopping Fraud', 'Phishing', 'Identity Theft', 'Online Blackmail', 'Job Fraud', 'Loan Scam', 'Romance Scam'];
const SEVERITY_OPTS = ['high', 'medium', 'low'];

export default function AdminPage() {
  const navigate = useNavigate();
  const { isAdmin, loading: authLoading, profileName } = useAuth();
  const { t } = useLanguage();

  // ── Tab state
  const [activeTab, setActiveTab] = useState(0);

  // ── Load state
  const [pageLoading, setPageLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // ── Queue state
  const [queue, setQueue] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [inspectItem, setInspectItem] = useState(null);
  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All categories');

  // ── Alerts state
  const [alerts, setAlerts] = useState([]);
  const [alertForm, setAlertForm] = useState({ title: '', category: 'Investment Scam', severity: 'high', region: 'Pan-India', message: '' });
  const [alertSaving, setAlertSaving] = useState(false);

  // ── Audit log state
  const [auditLog, setAuditLog] = useState([]);

  // ── Trending Videos state
  const [pinnedVideos, setPinnedVideos] = useState([]);
  const [youtubeConfigured, setYoutubeConfigured] = useState(false);
  const [videoForm, setVideoForm] = useState({
    title: '',
    youtube_url: '',
    category: 'Investment Scam',
    channel_name: 'Official / Cyber Dost',
    description: '',
  });
  const [videoSaving, setVideoSaving] = useState(false);

  // ── Cyber Safety Academy state
  const [academyData, setAcademyData] = useState({ analytics: null, lessons: [] });
  const [lessonForm, setLessonForm] = useState({
    track_id: 'youth',
    title: '',
    topic: '',
    objective: '',
    content: '',
    warning_signs: '',
    recommended_action: '',
    quiz_question: '',
    quiz_correct: '',
  });
  const [lessonSaving, setLessonSaving] = useState(false);

  // ── Radar Sightings state
  const [radarPings, setRadarPings] = useState([]);

  // ── Bootcamp Contests state
  const [contests, setContests] = useState([]);
  const [contestForm, setContestForm] = useState({
    title: '',
    code: '',
    institution: '',
    sponsor_name: '',
    prize_pool: '₹5,000 Prize Pool + Verified Certificates',
    entry_fee: 0,
    visibility: 'public',
  });
  const [contestSaving, setContestSaving] = useState(false);
  const [qrContest, setQrContest] = useState(null);

  // ── Toast
  const { toasts, show: showToast } = useToast();

  // ── Load all admin data
  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) { setPageLoading(false); return; }

    setPageLoading(true);
    Promise.allSettled([
      incidentApi.getAdminQueue(),
      incidentApi.getAuditLog(),
      incidentApi.getAlerts(),
      videoApi.getTrending(),
      sensitizationApi.getAdminOverview(),
      radarApi.getAdminPings(),
      challengeApi.listAdminContests(),
    ]).then(([qRes, aRes, alRes, vRes, acRes, rpRes, ctRes]) => {
      if (qRes.status === 'fulfilled' && qRes.value?.data?.success) {
        setQueue(qRes.value.data.data || []);
      }
      if (aRes.status === 'fulfilled' && aRes.value?.data?.success) {
        setAuditLog(aRes.value.data.data || []);
      }
      if (alRes.status === 'fulfilled' && alRes.value?.data?.success) {
        setAlerts(alRes.value.data.data || []);
      }
      if (vRes.status === 'fulfilled' && vRes.value?.data?.success) {
        setPinnedVideos(vRes.value.data.data?.pinned || []);
        setYoutubeConfigured(Boolean(vRes.value.data.data?.youtubeConfigured));
      }
      if (acRes.status === 'fulfilled' && acRes.value?.data?.success) {
        setAcademyData(acRes.value.data.data || { analytics: null, lessons: [] });
      }
      if (rpRes.status === 'fulfilled' && rpRes.value?.data?.success) {
        setRadarPings(rpRes.value.data.data || []);
      }
      if (ctRes.status === 'fulfilled' && ctRes.value?.data?.success) {
        setContests(ctRes.value.data.data || []);
      }
      setPageLoading(false);
    }).catch(() => {
      setErrorMsg('Failed to load admin data. Check your session and try again.');
      setPageLoading(false);
    });
  }, [isAdmin, authLoading]);

  // ── Queue helpers
  const handleSaveModeration = useCallback(async (id, updates) => {
    setSavingId(id);
    try {
      const res = await incidentApi.updateModeration(id, updates);
      if (res.data?.success) {
        setQueue((prev) => prev.map((item) =>
          item.id === id
            ? {
                ...item,
                redactionStatus: updates.verification_status === 'screened' ? 'Screened' : 'Review needed',
                publicationStatus:
                  updates.publication_status === 'published' ? 'Public'
                  : updates.publication_status === 'rejected' ? 'Rejected'
                  : 'Hidden',
                flags: updates.publication_status === 'published' ? 'Approved by moderator' : item.flags,
                isDanger: false,
              }
            : item
        ));
        setAuditLog((prev) => [{ id: `aud-${Date.now()}`, actor: profileName, action: 'UPDATE_MODERATION', targetRef: id, details: Object.keys(updates).join(', '), timestamp: new Date().toISOString() }, ...prev]);
        showToast(`${id} updated successfully`);
      }
    } catch (err) {
      showToast(`Failed to update ${id}: ${err.response?.data?.error || err.message}`, 'error');
    } finally {
      setSavingId(null);
    }
  }, [profileName, showToast]);

  const handleQuickApprove = useCallback((id) => {
    handleSaveModeration(id, { publication_status: 'published', verification_status: 'screened' });
  }, [handleSaveModeration]);

  const handleQuickHide = useCallback((id) => {
    handleSaveModeration(id, { publication_status: 'private', verification_status: 'screened' });
  }, [handleSaveModeration]);

  const handleDelete = useCallback(async (id) => {
    setSavingId(id);
    try {
      await incidentApi.deleteIncident(id);
      setQueue((prev) => prev.filter((item) => item.id !== id));
      setAuditLog((prev) => [{ id: `aud-${Date.now()}`, actor: profileName, action: 'DELETE_INCIDENT', targetRef: id, details: 'Deleted by moderator', timestamp: new Date().toISOString() }, ...prev]);
      showToast(`${id} deleted`);
    } catch (err) {
      showToast(`Delete failed: ${err.response?.data?.error || err.message}`, 'error');
    } finally {
      setSavingId(null);
    }
  }, [profileName, showToast]);

  // ── Queue filtered
  const filteredQueue = queue.filter((r) => {
    if (statusFilter !== 'All' && !r.publicationStatus?.toLowerCase().includes(statusFilter.toLowerCase()) && !r.redactionStatus?.toLowerCase().includes(statusFilter.toLowerCase())) return false;
    if (catFilter !== 'All categories' && r.category !== catFilter) return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      if (!r.id?.toLowerCase().includes(q) && !r.category?.toLowerCase().includes(q) && !r.flags?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  // ── Surge alert helpers
  const handleCreateAlert = async () => {
    if (!alertForm.title.trim() || !alertForm.message.trim()) {
      showToast('Title and message are required', 'error');
      return;
    }
    setAlertSaving(true);
    try {
      const res = await incidentApi.createAlert(alertForm);
      if (res.data?.success) {
        setAlerts((prev) => [res.data.data, ...prev]);
        setAlertForm({ title: '', category: 'Investment Scam', severity: 'high', region: 'Pan-India', message: '' });
        showToast('Alert published');
      }
    } catch (err) {
      showToast(`Failed to publish alert: ${err.response?.data?.error || err.message}`, 'error');
    } finally {
      setAlertSaving(false);
    }
  };

  const handleRemoveAlert = async (id) => {
    try {
      await incidentApi.deleteAlert(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      showToast('Alert removed');
    } catch (err) {
      showToast(`Failed: ${err.response?.data?.error || err.message}`, 'error');
    }
  };

  // ── Trending Video helpers
  const handleAddVideo = async () => {
    if (!videoForm.title.trim() || !videoForm.youtube_url.trim()) {
      showToast('Video title and YouTube URL are required', 'error');
      return;
    }
    setVideoSaving(true);
    try {
      const res = await videoApi.addAdminVideo(videoForm);
      if (res.data?.success) {
        setPinnedVideos((prev) => [res.data.data, ...prev]);
        setVideoForm({
          title: '',
          youtube_url: '',
          category: 'Investment Scam',
          channel_name: 'Official / Cyber Dost',
          description: '',
        });
        showToast('Trending video pinned');
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to add video', 'error');
    } finally {
      setVideoSaving(false);
    }
  };

  const handleRemoveVideo = async (id) => {
    try {
      await videoApi.deleteAdminVideo(id);
      setPinnedVideos((prev) => prev.filter((v) => v.id !== id));
      showToast('Video removed');
    } catch (err) {
      showToast(`Failed: ${err.response?.data?.error || err.message}`, 'error');
    }
  };

  const handleDeleteRadarPing = async (id) => {
    try {
      await radarApi.deleteAdminPing(id);
      setRadarPings((prev) => prev.filter((p) => p.id !== id));
      showToast('Radar sighting removed');
    } catch (err) {
      showToast(`Failed: ${err.response?.data?.error || err.message}`, 'error');
    }
  };

  // ── Bootcamp Contest Admin helpers
  const handleCreateContest = async () => {
    if (!contestForm.title.trim()) {
      showToast('Contest title is required', 'error');
      return;
    }
    setContestSaving(true);
    try {
      const res = await challengeApi.createAdminContest(contestForm);
      if (res.data?.success) {
        setContests((prev) => [res.data.data, ...prev]);
        setContestForm({
          title: '',
          code: '',
          institution: '',
          sponsor_name: '',
          prize_pool: '₹5,000 Prize Pool + Verified Certificates',
          entry_fee: 0,
          visibility: 'public',
        });
        showToast(`Contest created! Room code: ${res.data.data.code}`);
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create contest', 'error');
    } finally {
      setContestSaving(false);
    }
  };

  const handleToggleContestStatus = async (c) => {
    const nextStatus = c.status === 'live' ? 'ended' : 'live';
    try {
      const res = await challengeApi.updateAdminContestStatus(c.code, nextStatus);
      if (res.data?.success) {
        setContests((prev) => prev.map((x) => (x.code === c.code ? { ...x, status: nextStatus } : x)));
        showToast(`Contest ${c.code} marked ${nextStatus}`);
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to update status', 'error');
    }
  };

  const handleDeleteContest = async (code) => {
    try {
      await challengeApi.deleteAdminContest(code);
      setContests((prev) => prev.filter((c) => c.code !== code));
      showToast(`Contest ${code} deleted`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to delete contest', 'error');
    }
  };

  const handleExportContestCsv = async (code) => {
    try {
      const res = await challengeApi.exportContestCsv(code);
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `contest-${code}-winners.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${code} participants CSV`);
    } catch {
      showToast('Failed to export contest CSV', 'error');
    }
  };

  // ── Cyber Safety Academy Admin helpers
  const handleCreateLesson = async () => {
    if (!lessonForm.title.trim() || !lessonForm.content.trim()) {
      showToast('Lesson title and content are required', 'error');
      return;
    }
    setLessonSaving(true);
    try {
      const res = await sensitizationApi.createAdminLesson(lessonForm);
      if (res.data?.success) {
        const fresh = await sensitizationApi.getAdminOverview();
        if (fresh.data?.success) setAcademyData(fresh.data.data);
        setLessonForm({
          track_id: 'youth',
          title: '',
          topic: '',
          objective: '',
          content: '',
          warning_signs: '',
          recommended_action: '',
          quiz_question: '',
          quiz_correct: '',
        });
        showToast('New lesson published to Cyber Safety Academy');
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create lesson', 'error');
    } finally {
      setLessonSaving(false);
    }
  };

  const handleToggleLessonStatus = async (lesson) => {
    const nextStatus = lesson.status === 'published' ? 'archived' : 'published';
    try {
      const res = await sensitizationApi.updateAdminLesson(lesson.id, nextStatus);
      if (res.data?.success) {
        setAcademyData((prev) => ({
          ...prev,
          lessons: prev.lessons.map((l) => (l.id === lesson.id ? { ...l, status: nextStatus, reviewed_at: res.data.data.reviewed_at } : l)),
        }));
        showToast(`Lesson ${nextStatus}`);
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to update lesson', 'error');
    }
  };

  // ── Export
  const handleExport = async (format) => {
    try {
      const res = await incidentApi.exportIncidents(format);
      if (format === 'csv') {
        const blob = new Blob([res.data], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'fraudlens_export.csv'; a.click();
        URL.revokeObjectURL(url);
      } else {
        const blob = new Blob([JSON.stringify(res.data?.data || res.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'fraudlens_export.json'; a.click();
        URL.revokeObjectURL(url);
      }
      showToast(`${format.toUpperCase()} export downloaded`);
    } catch (err) {
      showToast(`Export failed: ${err.message}`, 'error');
    }
  };

  // ── Summary counts
  const awaitingCount = queue.filter((q) => q.publicationStatus !== 'Public').length;
  const reviewNeeded = queue.filter((q) => q.redactionStatus?.includes('needed')).length;
  const clearedCount = queue.filter((q) => q.publicationStatus === 'Public').length;
  const duplicateCount = queue.filter((q) => q.flags?.toLowerCase().includes('duplicate')).length;

  // ── RBAC guard
  if (!authLoading && !isAdmin) {
    return (
      <div style={{ padding: '64px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🛡️</div>
        <h2 style={{ margin: '0 0 8px', color: 'var(--ink)' }}>Access restricted</h2>
        <p style={{ color: 'var(--muted)', maxWidth: 400, margin: '0 auto 24px' }}>
          You don't have admin privileges. If you should have access, contact the platform administrator
          or sign in with your admin account.
        </p>
        <Button variant="primary" onClick={() => navigate('/overview')}>Back to overview</Button>
      </div>
    );
  }

  if (authLoading || pageLoading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
        <span style={{ fontSize: 13 }}>Loading admin console…</span>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <p style={{ color: 'var(--warning)', marginBottom: 16 }}>{errorMsg}</p>
        <Button variant="secondary" onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <>
      {/* Toast notifications */}
      <div className="admin-toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`admin-toast ${t.type === 'error' ? 'admin-toast--error' : ''}`}>
            {t.msg}
          </div>
        ))}
      </div>

      <PageHeader
        eyebrow="Moderation workspace"
        title={t('admin.title', 'Admin Console')}
        description={t('admin.desc', 'Moderate reports, publish surge alerts, and review audit history.')}
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="admin-badge"><Icon name="shield" /> Moderator view</span>
            <Button variant="secondary" onClick={() => handleExport('csv')}>↓ CSV</Button>
            <Button variant="secondary" onClick={() => handleExport('json')}>↓ JSON</Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="admin-stats">
        {[
          ['Awaiting review', awaitingCount],
          ['PII redaction needed', reviewNeeded],
          ['Possible duplicates', duplicateCount],
          ['Cleared for samples', clearedCount],
        ].map(([label, val]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{val}</strong>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            className={`admin-tab-btn${activeTab === i ? ' active' : ''}`}
            onClick={() => setActiveTab(i)}
          >
            {tab}
            {i === 0 && awaitingCount > 0 && <span className="admin-tab-badge">{awaitingCount}</span>}
            {i === 2 && auditLog.length > 0 && <span className="admin-tab-badge admin-tab-badge--neutral">{auditLog.length}</span>}
          </button>
        ))}
      </div>

      {/* ── Tab 0: Moderation Queue */}
      {activeTab === 0 && (
        <section className="panel reports-table admin-table">
          {/* Filters */}
          <div className="admin-filters">
            <input
              className="search-input"
              placeholder="Search by ID, category, flag…"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              style={{ flex: 1, minWidth: 180 }}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="admin-select">
              {STATUS_OPTS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="admin-select">
              {CATEGORY_OPTS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Head */}
          <div className="table-head admin-queue-head">
            <span>Report</span>
            <span>Flags / Indicators</span>
            <span>Redaction</span>
            <span>Visibility</span>
            <span>Actions</span>
          </div>

          {filteredQueue.length === 0 && (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              No reports match your filters.
            </div>
          )}

          {filteredQueue.map((r) => (
            <div className="table-row admin-queue-row" key={r.id}>
              <span>
                <b style={{ fontSize: 13 }}>{r.id}</b>
                <small style={{ display: 'block', color: 'var(--muted)' }}>{r.category}</small>
                <small style={{ display: 'block', color: 'var(--muted)' }}>{r.platform} · {r.incident_date}</small>
              </span>
              <span>
                <span className={r.isDanger ? 'flag danger' : 'flag'}>{r.flags}</span>
              </span>
              <span>
                <i className={r.redactionStatus?.includes('needed') ? 'warn' : 'ready'} />
                {r.redactionStatus}
              </span>
              <span style={{ fontWeight: r.publicationStatus === 'Public' ? 600 : 400, color: r.publicationStatus === 'Public' ? 'var(--green, #1a7f4b)' : r.publicationStatus === 'Rejected' ? 'var(--danger, #c0392b)' : 'var(--ink)' }}>
                {r.publicationStatus}
              </span>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Button
                  variant="secondary"
                  disabled={savingId === r.id}
                  onClick={() => setInspectItem(r)}
                >
                  Inspect
                </Button>
                <Button
                  variant={r.publicationStatus === 'Public' ? 'primary' : 'secondary'}
                  disabled={savingId === r.id || r.publicationStatus === 'Public'}
                  onClick={() => handleQuickApprove(r.id)}
                >
                  {savingId === r.id ? '…' : r.publicationStatus === 'Public' ? '✓ Live' : 'Approve'}
                </Button>
                <Button
                  variant="secondary"
                  disabled={savingId === r.id}
                  onClick={() => handleQuickHide(r.id)}
                  style={{ color: '#7f6b48' }}
                >
                  Hide
                </Button>
                <Button
                  variant="secondary"
                  disabled={savingId === r.id}
                  onClick={() => { if (window.confirm(`Delete ${r.id}?`)) handleDelete(r.id); }}
                  style={{ color: 'var(--danger, #c0392b)' }}
                >
                  Del
                </Button>
              </span>
            </div>
          ))}
        </section>
      )}

      {/* ── Tab 1: Surge Alerts */}
      {activeTab === 1 && (
        <section className="panel" style={{ padding: '20px 24px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Publish a new surge alert</h3>
          <div className="admin-alert-form">
            <input
              className="search-input"
              placeholder="Alert title (e.g. Fake TRAI Digital Arrest Surge)"
              value={alertForm.title}
              onChange={(e) => setAlertForm((f) => ({ ...f, title: e.target.value }))}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select className="admin-select" value={alertForm.category} onChange={(e) => setAlertForm((f) => ({ ...f, category: e.target.value }))}>
                {CATEGORY_OPTS.filter((c) => c !== 'All categories').map((c) => <option key={c}>{c}</option>)}
              </select>
              <select className="admin-select" value={alertForm.severity} onChange={(e) => setAlertForm((f) => ({ ...f, severity: e.target.value }))}>
                {SEVERITY_OPTS.map((s) => <option key={s}>{s}</option>)}
              </select>
              <input
                className="search-input"
                placeholder="Region (e.g. Pan-India, Maharashtra)"
                value={alertForm.region}
                onChange={(e) => setAlertForm((f) => ({ ...f, region: e.target.value }))}
                style={{ flex: 1, minWidth: 160 }}
              />
            </div>
            <textarea
              placeholder="Alert message shown to users on the Overview page…"
              value={alertForm.message}
              onChange={(e) => setAlertForm((f) => ({ ...f, message: e.target.value }))}
              rows={4}
              style={{
                width: '100%', padding: '10px 12px', border: '1px solid var(--border)',
                borderRadius: 8, fontSize: 13, lineHeight: 1.6, resize: 'vertical',
                fontFamily: 'inherit', color: 'var(--ink)', boxSizing: 'border-box',
              }}
            />
            <Button variant="primary" disabled={alertSaving} onClick={handleCreateAlert}>
              {alertSaving ? 'Publishing…' : 'Publish alert'}
            </Button>
          </div>

          <h3 style={{ margin: '28px 0 12px', fontSize: 15, fontWeight: 700 }}>Active alerts ({alerts.length})</h3>
          {alerts.length === 0 && (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>No active alerts.</p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {alerts.map((a) => (
              <div key={a.id} className="admin-alert-card">
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <strong style={{ fontSize: 14 }}>{a.title}</strong>
                    <SeverityBadge level={a.severity} />
                    <span className="flag" style={{ fontSize: 11 }}>{a.category}</span>
                    <span style={{ fontSize: 11, color: 'var(--muted)' }}>{a.region}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{a.message}</p>
                  <small style={{ color: 'var(--muted)', fontSize: 11 }}>{new Date(a.created_at).toLocaleString('en-IN')}</small>
                </div>
                <Button
                  variant="secondary"
                  style={{ color: 'var(--danger, #c0392b)', flexShrink: 0 }}
                  onClick={() => handleRemoveAlert(a.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Tab 2: Audit Log */}
      {activeTab === 2 && (
        <section className="panel reports-table">
          <div className="table-head audit-head">
            <span>Actor</span>
            <span>Action</span>
            <span>Target</span>
            <span>Details</span>
            <span>Time</span>
          </div>
          {auditLog.length === 0 && (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              No audit entries yet. Admin actions will appear here.
            </div>
          )}
          {auditLog.map((entry) => (
            <div className="table-row audit-row" key={entry.id}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>{entry.actor || '—'}</span>
              <span>
                <span className={`admin-action-badge admin-action-badge--${entry.action?.includes('DELETE') ? 'danger' : entry.action?.includes('ALERT') ? 'warn' : 'info'}`}>
                  {entry.action}
                </span>
              </span>
              <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{entry.targetRef}</span>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>{entry.details || '—'}</span>
              <span style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                {entry.timestamp ? new Date(entry.timestamp).toLocaleString('en-IN') : '—'}
              </span>
            </div>
          ))}
        </section>
      )}

      {/* ── Tab 3: Trending Videos */}
      {activeTab === 3 && (
        <section className="panel" style={{ padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Pin a Trending Fraud Video (YouTube)</h3>
            <span className="flag" style={{ background: youtubeConfigured ? '#eefaf3' : '#fff8e6', color: youtubeConfigured ? '#1a7f4b' : '#7f6b48' }}>
              {youtubeConfigured ? '✓ Auto YouTube API Active' : 'Auto YouTube API: Not Configured (set YOUTUBE_API_KEY)'}
            </span>
          </div>
          <div className="admin-alert-form">
            <input
              className="search-input"
              placeholder="Video title (e.g. Digital Arrest Scam Alert — RBI & Cyber Dost)"
              value={videoForm.title}
              onChange={(e) => setVideoForm((f) => ({ ...f, title: e.target.value }))}
            />
            <input
              className="search-input"
              placeholder="YouTube URL (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)"
              value={videoForm.youtube_url}
              onChange={(e) => setVideoForm((f) => ({ ...f, youtube_url: e.target.value }))}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select
                className="admin-select"
                value={videoForm.category}
                onChange={(e) => setVideoForm((f) => ({ ...f, category: e.target.value }))}
              >
                {['Investment Scam', 'UPI Fraud', 'Phishing', 'Digital Arrest / KYC', 'Job Fraud', 'Online Blackmail', 'Online Shopping Fraud', 'Identity Theft'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input
                className="search-input"
                placeholder="Channel / Source (e.g. Cyber Dost, RBI)"
                value={videoForm.channel_name}
                onChange={(e) => setVideoForm((f) => ({ ...f, channel_name: e.target.value }))}
                style={{ flex: 1, minWidth: 180 }}
              />
            </div>
            <textarea
              placeholder="Short summary of what users will learn from this video (optional)…"
              value={videoForm.description}
              onChange={(e) => setVideoForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              style={{
                width: '100%', padding: '10px 12px', border: '1px solid var(--border)',
                borderRadius: 8, fontSize: 13, lineHeight: 1.6, resize: 'vertical',
                fontFamily: 'inherit', color: 'var(--ink)', boxSizing: 'border-box',
              }}
            />
            <Button variant="primary" disabled={videoSaving} onClick={handleAddVideo}>
              {videoSaving ? 'Pinning…' : 'Pin Trending Video'}
            </Button>
          </div>

          <h3 style={{ margin: '28px 0 12px', fontSize: 15, fontWeight: 700 }}>Pinned videos ({pinnedVideos.length})</h3>
          {pinnedVideos.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>No pinned videos yet. Paste any YouTube link above to feature it on Fraud Trends.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {pinnedVideos.map((v) => (
                <div key={v.id} className="admin-alert-card" style={{ alignItems: 'center' }}>
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    style={{ width: 120, height: 68, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      <strong style={{ fontSize: 14 }}>{v.title}</strong>
                      <span className="flag" style={{ fontSize: 11 }}>{v.category}</span>
                      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{v.channel_name}</span>
                    </div>
                    {v.description && <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{v.description}</p>}
                    <a href={v.youtube_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: 'var(--blue)' }}>
                      {v.youtube_url} ↗
                    </a>
                  </div>
                  <Button
                    variant="secondary"
                    style={{ color: 'var(--danger, #c0392b)', flexShrink: 0 }}
                    onClick={() => handleRemoveVideo(v.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── Tab 4: Cyber Safety Academy (Lesson Manager & Analytics) */}
      {activeTab === 4 && (
        <section className="panel" style={{ padding: '20px 24px' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700 }}>Learning Analytics</h3>
          <div className="admin-stats" style={{ marginBottom: 22 }}>
            <div>
              <span>Total Lesson Completions</span>
              <strong>{academyData.analytics?.totalCompletions ?? 0}</strong>
            </div>
            <div>
              <span>Average Quiz Score</span>
              <strong>{academyData.analytics?.avgScore ?? 0}%</strong>
            </div>
            <div>
              <span>Published Lessons</span>
              <strong>{academyData.analytics?.publishedCount ?? 0} / {academyData.analytics?.totalLessons ?? 0}</strong>
            </div>
            <div>
              <span>By Path (Ch / Yo / Sr / Ct / Wm)</span>
              <strong style={{ fontSize: 16 }}>
                {academyData.analytics?.trackCompletions?.children ?? 0} / {academyData.analytics?.trackCompletions?.youth ?? 0} / {academyData.analytics?.trackCompletions?.seniors ?? 0} / {academyData.analytics?.trackCompletions?.citizens ?? 0} / {academyData.analytics?.trackCompletions?.women ?? 0}
              </strong>
            </div>
          </div>

          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700 }}>Add a New Lesson</h3>
          <div className="admin-alert-form" style={{ marginBottom: 26 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select
                className="admin-select"
                value={lessonForm.track_id}
                onChange={(e) => setLessonForm((f) => ({ ...f, track_id: e.target.value }))}
              >
                <option value="children">Children Path</option>
                <option value="youth">Youth Path</option>
                <option value="seniors">Senior Citizens Path</option>
                <option value="citizens">Normal Citizens Path</option>
                <option value="women">Women Path</option>
              </select>
              <input
                className="search-input"
                placeholder="Topic (e.g. Parcel Delivery Scam)"
                value={lessonForm.topic}
                onChange={(e) => setLessonForm((f) => ({ ...f, topic: e.target.value }))}
                style={{ flex: 1, minWidth: 180 }}
              />
            </div>
            <input
              className="search-input"
              placeholder="Lesson title *"
              value={lessonForm.title}
              onChange={(e) => setLessonForm((f) => ({ ...f, title: e.target.value }))}
            />
            <input
              className="search-input"
              placeholder="Learning objective (what the user will learn)"
              value={lessonForm.objective}
              onChange={(e) => setLessonForm((f) => ({ ...f, objective: e.target.value }))}
            />
            <textarea
              rows={3}
              placeholder="Plain-language lesson explanation *"
              value={lessonForm.content}
              onChange={(e) => setLessonForm((f) => ({ ...f, content: e.target.value }))}
              style={{
                width: '100%', padding: '10px 12px', border: '1px solid var(--border)',
                borderRadius: 8, fontSize: 13, lineHeight: 1.6, resize: 'vertical',
                fontFamily: 'inherit', color: 'var(--ink)', boxSizing: 'border-box',
              }}
            />
            <textarea
              rows={2}
              placeholder="Warning signs (one per line)"
              value={lessonForm.warning_signs}
              onChange={(e) => setLessonForm((f) => ({ ...f, warning_signs: e.target.value }))}
              style={{
                width: '100%', padding: '10px 12px', border: '1px solid var(--border)',
                borderRadius: 8, fontSize: 13, lineHeight: 1.5, resize: 'vertical',
                fontFamily: 'inherit', color: 'var(--ink)', boxSizing: 'border-box',
              }}
            />
            <input
              className="search-input"
              placeholder="Recommended safe action"
              value={lessonForm.recommended_action}
              onChange={(e) => setLessonForm((f) => ({ ...f, recommended_action: e.target.value }))}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                className="search-input"
                placeholder="Quiz question (optional)"
                value={lessonForm.quiz_question}
                onChange={(e) => setLessonForm((f) => ({ ...f, quiz_question: e.target.value }))}
                style={{ flex: 1, minWidth: 200 }}
              />
              <input
                className="search-input"
                placeholder="Correct quiz answer (optional)"
                value={lessonForm.quiz_correct}
                onChange={(e) => setLessonForm((f) => ({ ...f, quiz_correct: e.target.value }))}
                style={{ flex: 1, minWidth: 200 }}
              />
            </div>
            <Button variant="primary" disabled={lessonSaving} onClick={handleCreateLesson}>
              {lessonSaving ? 'Publishing…' : 'Publish New Lesson'}
            </Button>
          </div>

          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700 }}>
            Manage Lessons ({academyData.lessons.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {academyData.lessons.map((l) => (
              <div key={l.id} className="admin-alert-card" style={{ alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <strong style={{ fontSize: 14 }}>{l.title}</strong>
                    <span className="flag" style={{ fontSize: 11 }}>{l.track_id}</span>
                    <span className="flag" style={{ fontSize: 11, background: l.status === 'published' ? '#eefaf3' : '#f1f5f9', color: l.status === 'published' ? '#1a7f4b' : '#64748b' }}>
                      {l.status}
                    </span>
                  </div>
                  <small style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {l.topic} · {l.completions} completion{l.completions === 1 ? '' : 's'}
                    {l.avgScore !== null ? ` · Avg score: ${l.avgScore}%` : ''} · Reviewed: {l.reviewed_at}
                  </small>
                </div>
                <Button variant="secondary" onClick={() => handleToggleLessonStatus(l)}>
                  {l.status === 'published' ? 'Archive' : 'Publish'}
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: RADAR SIGHTINGS MODERATION */}
      {activeTab === 5 && (
        <section className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17 }}>Community Scam Radar Sightings</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                Review and remove spam or invalid +1 sightings submitted on the India Live Scam Radar.
              </p>
            </div>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)' }}>
              {radarPings.length} live sighting{radarPings.length === 1 ? '' : 's'}
            </span>
          </div>

          {radarPings.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>No community sightings logged yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {radarPings.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: '#fff',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>
                      {p.locality || p.city} — <span style={{ color: '#b45309' }}>{p.fraud_category}</span>
                    </div>
                    <small style={{ color: 'var(--muted)', fontSize: 12 }}>
                      {p.city}, {p.state} · {p.platform || 'WhatsApp'} · {new Date(p.created_at).toLocaleString()}
                    </small>
                  </div>
                  <Button variant="secondary" onClick={() => handleDeleteRadarPing(p.id)}>
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 6: BOOTCAMP & WEBSITE CONTESTS */}
      {activeTab === 6 && (
        <section className="card" style={{ padding: 20 }}>
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Create Bootcamp / Website Cyber Challenge Contest</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Launch contests for colleges, schools, or all FraudLens website users. Set Entry Fee to ₹0 for free/sponsored bootcamps or add a Razorpay skill-contest entry fee.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 14 }}>
            <input
              value={contestForm.title}
              onChange={(e) => setContestForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Contest Title (e.g. Jalgaon College Cyber Challenge)"
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
            <input
              value={contestForm.code}
              onChange={(e) => setContestForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
              placeholder="Room Code (optional, e.g. JLG2026)"
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
            <input
              value={contestForm.institution}
              onChange={(e) => setContestForm((p) => ({ ...p, institution: e.target.value }))}
              placeholder="College / School / Area"
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
            <input
              value={contestForm.sponsor_name}
              onChange={(e) => setContestForm((p) => ({ ...p, sponsor_name: e.target.value }))}
              placeholder="Sponsor Name (optional)"
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
            <input
              value={contestForm.prize_pool}
              onChange={(e) => setContestForm((p) => ({ ...p, prize_pool: e.target.value }))}
              placeholder="Prize Pool (e.g. ₹5,000 + Certificates)"
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
            <input
              type="number"
              min="0"
              value={contestForm.entry_fee}
              onChange={(e) => setContestForm((p) => ({ ...p, entry_fee: Number(e.target.value) || 0 }))}
              placeholder="Entry Fee ₹ (0 = Free)"
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
            <select
              value={contestForm.visibility}
              onChange={(e) => setContestForm((p) => ({ ...p, visibility: e.target.value }))}
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13, background: '#fff' }}
            >
              <option value="public">Public (All Website Users + Bootcamp)</option>
              <option value="private">Private (Room Code / QR Only)</option>
            </select>
          </div>

          <Button onClick={handleCreateContest} disabled={contestSaving}>
            {contestSaving ? 'Creating...' : '+ Launch Contest'}
          </Button>

          <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid var(--border)' }} />

          <h4 style={{ margin: '0 0 12px', fontSize: 15 }}>Active & Past Contests ({contests.length})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {contests.map((c) => {
              const joinUrl = `${window.location.origin}/challenge?code=${encodeURIComponent(c.code)}`;
              return (
                <div
                  key={c.code}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: '#fff',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--ink)' }}>
                      {c.title}{' '}
                      <span style={{ color: '#0284c7', fontSize: 12.5 }}>({c.code})</span>{' '}
                      <span className={`flag ${c.status === 'live' ? 'ready' : ''}`} style={{ fontSize: 11 }}>
                        {c.status}
                      </span>
                    </div>
                    <small style={{ color: 'var(--muted)', fontSize: 12 }}>
                      {c.institution} · {c.visibility === 'public' ? 'Public' : 'Room Code Only'} · Entry:{' '}
                      {c.entry_fee > 0 ? `₹${c.entry_fee}` : 'FREE'} · Prize: {c.prize_pool} ·{' '}
                      <strong>{c.participant_count || 0} joined</strong>
                    </small>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <Button variant="secondary" onClick={() => setQrContest({ ...c, joinUrl })}>
                      QR Code
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        navigator.clipboard?.writeText(joinUrl);
                        showToast(`Copied join link for ${c.code}`);
                      }}
                    >
                      Copy Link
                    </Button>
                    <Button variant="secondary" onClick={() => handleExportContestCsv(c.code)}>
                      ↓ CSV
                    </Button>
                    <Button variant="secondary" onClick={() => handleToggleContestStatus(c)}>
                      {c.status === 'live' ? 'End' : 'Set Live'}
                    </Button>
                    <Button variant="ghost" onClick={() => handleDeleteContest(c.code)}>
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {qrContest && (
            <div
              onClick={() => setQrContest(null)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
                padding: 20,
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  background: '#ffffff',
                  borderRadius: 16,
                  padding: 28,
                  maxWidth: 420,
                  width: '100%',
                  textAlign: 'center',
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 700, color: '#0284c7' }}>PROJECTOR QR CODE • SCAN TO JOIN</span>
                <h3 style={{ margin: '6px 0 4px', fontSize: 20 }}>{qrContest.title}</h3>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#475569' }}>
                  Room Code: <strong style={{ fontSize: 18, color: '#0f172a' }}>{qrContest.code}</strong>
                </p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(qrContest.joinUrl)}`}
                  alt={`QR Code for ${qrContest.code}`}
                  width={240}
                  height={240}
                  style={{ borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 12 }}
                />
                <div style={{ fontSize: 12, color: '#64748b', wordBreak: 'break-all', marginBottom: 14 }}>
                  {qrContest.joinUrl}
                </div>
                <Button onClick={() => setQrContest(null)}>Close</Button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Admin disclaimer */}
      <div className="admin-note" style={{ marginTop: 24 }}>
        <Icon name="alert" />
        <p>
          Reports are user-submitted and unverified. Moderation controls privacy and sample visibility only.
          It does not determine whether an allegation is true or whether any person is guilty.
        </p>
      </div>

      {/* Inspect modal */}
      {inspectItem && (
        <InspectModal
          item={inspectItem}
          onClose={() => setInspectItem(null)}
          onSave={handleSaveModeration}
          onDelete={handleDelete}
          onHide={handleQuickHide}
        />
      )}
    </>
  );
}
