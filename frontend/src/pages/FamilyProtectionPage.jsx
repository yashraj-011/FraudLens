import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import FamilyPosterGenerator from '../components/family/FamilyPosterGenerator';
import { useAuth } from '../context/AuthContext';
import { familyApi, radarApi } from '../services/api';

const TABS = [
  { id: 'shield', label: 'Family Shield & Consent' },
  { id: 'triage', label: 'Check With Family' },
  { id: 'posters', label: 'Safety Posters (Parents)' },
  { id: 'checklist', label: 'Family Checklist' },
  { id: 'alerts', label: 'City Alerts & Reports' },
];

const RISK_STYLES = {
  High: { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' },
  Medium: { bg: '#fffbeb', color: '#b45309', border: '#fde68a' },
  Low: { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' },
};

const STATUS_LABELS = {
  pending: { label: 'Awaiting Family Advice', cls: 'warn' },
  safe: { label: 'Verified Safe', cls: 'ready' },
  suspicious: { label: 'Suspicious — Caution', cls: 'warn' },
  scam_confirmed: { label: 'Confirmed Scam — Do Not Pay', cls: 'danger' },
};

export default function FamilyProtectionPage() {
  const [searchParams] = useSearchParams();
  const { profileName, profileEmail } = useAuth();
  const [activeTab, setActiveTab] = useState('shield');
  const [catalogs, setCatalogs] = useState({ checklist: [], banks: [], posterContent: {} });
  const [cities, setCities] = useState([]);
  const [circles, setCircles] = useState([]);
  const [selectedCircleId, setSelectedCircleId] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', text: '' });

  // Create circle form
  const [circleName, setCircleName] = useState('');
  const [ownerName, setOwnerName] = useState(profileName || '');
  const [ownerEmail, setOwnerEmail] = useState(profileEmail || '');
  const [ownerCity, setOwnerCity] = useState('');

  // Join circle form (auto-fills ?invite=FAM-XXXXXX from WhatsApp invite link)
  const [inviteCode, setInviteCode] = useState(() => (searchParams.get('invite') || '').toUpperCase());
  const [joinName, setJoinName] = useState(profileName || '');
  const [joinEmail, setJoinEmail] = useState(profileEmail || '');
  const [joinRelation, setJoinRelation] = useState('Parent');
  const [joinCity, setJoinCity] = useState('');
  const [joinConsent, setJoinConsent] = useState(false);
  const [joinShareReports, setJoinShareReports] = useState(false);

  // Add managed member form
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState('Mother');
  const [newMemberCity, setNewMemberCity] = useState('');
  const [newMemberConsent, setNewMemberConsent] = useState(false);

  // Group settings (rename / delete) & member edit
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [editCircleName, setEditCircleName] = useState('');
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [editMemberForm, setEditMemberForm] = useState({ display_name: '', email: '', relation: '', city: '' });

  // Check With Family triage form
  const [triageMessage, setTriageMessage] = useState('');
  const [triageIdentifier, setTriageIdentifier] = useState('');
  const [triageChannel, setTriageChannel] = useState('WhatsApp');
  const [triageAmount, setTriageAmount] = useState('');
  const [triageOnBehalf, setTriageOnBehalf] = useState('');
  const [triageSubmitting, setTriageSubmitting] = useState(false);
  const [advisorNotes, setAdvisorNotes] = useState({});

  const showMsg = (text, type = 'success') => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 4500);
  };

  const loadInitial = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, citRes, cirRes] = await Promise.all([
        familyApi.getCatalogs(),
        radarApi.getCities().catch(() => ({ data: { data: [] } })),
        familyApi.getCircles(),
      ]);
      if (catRes.data?.success) setCatalogs(catRes.data.data);
      if (citRes.data?.data) setCities(citRes.data.data);
      const list = cirRes.data?.data || [];
      setCircles(list);
      if (list.length > 0) {
        setSelectedCircleId((prev) => prev || list[0].id);
      }
    } catch {
      showMsg('Could not load family protection data.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDashboard = useCallback(async (circleId) => {
    if (!circleId) {
      setDashboard(null);
      return;
    }
    try {
      const res = await familyApi.getDashboard(circleId);
      if (res.data?.success) {
        setDashboard(res.data.data);
      }
    } catch {
      setDashboard(null);
    }
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (selectedCircleId) loadDashboard(selectedCircleId);
  }, [selectedCircleId, loadDashboard]);

  const handleCreateCircle = async (e) => {
    e.preventDefault();
    try {
      const res = await familyApi.createCircle({
        name: circleName,
        ownerName: ownerName || profileName || 'Family Organizer',
        ownerEmail: ownerEmail || profileEmail || '',
        relation: 'Organizer',
        city: ownerCity,
      });
      const created = res.data?.data?.circle;
      if (created) {
        setCircleName('');
        await loadInitial();
        setSelectedCircleId(created.id);
        showMsg(`Created "${created.name}"! Share invite code ${created.invite_code} with your family.`);
      }
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not create family circle.', 'error');
    }
  };

  const handleJoinCircle = async (e) => {
    e.preventDefault();
    try {
      const res = await familyApi.joinCircle({
        inviteCode,
        displayName: joinName || profileName || 'Family Member',
        email: joinEmail,
        relation: joinRelation,
        city: joinCity,
        consent_share_checks: true,
        consent_share_reports: joinShareReports,
        consent_receive_alerts: true,
        consentConfirmed: joinConsent,
      });
      const joined = res.data?.data?.circle;
      if (joined) {
        setInviteCode('');
        setJoinConsent(false);
        await loadInitial();
        setSelectedCircleId(joined.id);
        showMsg(`Joined "${joined.name}" with your chosen consent settings.`);
      }
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not join circle.', 'error');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedCircleId) return;
    try {
      await familyApi.addMember(selectedCircleId, {
        display_name: newMemberName,
        email: newMemberEmail,
        relation: newMemberRelation,
        city: newMemberCity,
        consent_confirmed: newMemberConsent,
        consent_share_checks: true,
        consent_share_reports: false,
        consent_receive_alerts: true,
      });
      setNewMemberName('');
      setNewMemberEmail('');
      setNewMemberConsent(false);
      setShowAddMember(false);
      await loadDashboard(selectedCircleId);
      showMsg('Family member added with recorded permission.');
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not add family member.', 'error');
    }
  };

  const handleToggleConsent = async (member, field) => {
    try {
      await familyApi.updateConsent(selectedCircleId, member.id, {
        [field]: !member[field],
      });
      await loadDashboard(selectedCircleId);
      showMsg('Consent preference updated.');
    } catch (err) {
      showMsg(err.response?.data?.error || 'Only you (or organizer for managed dependents) can change this.', 'error');
    }
  };

  const handleRemoveMember = async (member) => {
    if (!window.confirm(`Remove ${member.display_name} from this family circle?`)) return;
    try {
      await familyApi.removeMember(selectedCircleId, member.id);
      await loadDashboard(selectedCircleId);
      showMsg(`${member.display_name} removed.`);
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not remove member.', 'error');
    }
  };

  const handleRenameCircle = async (e) => {
    e.preventDefault();
    if (!selectedCircleId) return;
    try {
      await familyApi.updateCircle(selectedCircleId, { name: editCircleName });
      setShowGroupSettings(false);
      await loadInitial();
      await loadDashboard(selectedCircleId);
      showMsg('Family group name updated.');
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not rename family group.', 'error');
    }
  };

  const handleDeleteCircle = async () => {
    if (!selectedCircleId || !dashboard) return;
    if (!window.confirm(`Delete "${dashboard.circle.name}" permanently? All members, check requests, and checklist progress in this group will be removed.`)) {
      return;
    }
    try {
      await familyApi.deleteCircle(selectedCircleId);
      setShowGroupSettings(false);
      setDashboard(null);
      setSelectedCircleId('');
      await loadInitial();
      showMsg('Family group deleted.');
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not delete family group.', 'error');
    }
  };

  const startEditMember = (member) => {
    setEditingMemberId(member.id);
    setEditMemberForm({
      display_name: member.display_name || '',
      email: member.email || '',
      relation: member.relation || 'Family Member',
      city: member.city || '',
    });
  };

  const handleSaveMemberEdit = async (e, memberId) => {
    e.preventDefault();
    try {
      await familyApi.updateMember(selectedCircleId, memberId, editMemberForm);
      setEditingMemberId(null);
      await loadDashboard(selectedCircleId);
      showMsg('Family member details updated.');
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not update family member.', 'error');
    }
  };

  const handleSubmitTriage = async (e) => {
    e.preventDefault();
    if (!selectedCircleId) return;
    setTriageSubmitting(true);
    try {
      const triageRes = await familyApi.createTriage(selectedCircleId, {
        message_text: triageMessage,
        identifier: triageIdentifier,
        channel: triageChannel,
        amount_requested: triageAmount,
        on_behalf_of: triageOnBehalf,
      });
      setTriageMessage('');
      setTriageIdentifier('');
      setTriageAmount('');
      await loadDashboard(selectedCircleId);
      const emailCount = triageRes.data?.data?.notified_emails_count || 0;
      showMsg(
        emailCount > 0
          ? `Sent to your family circle and emailed ${emailCount} family member(s) for verification.`
          : 'Sent to your family circle with automated risk analysis.'
      );
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not submit check request.', 'error');
    } finally {
      setTriageSubmitting(false);
    }
  };

  const handleResolveTriage = async (requestId, status) => {
    try {
      await familyApi.resolveTriage(selectedCircleId, requestId, {
        status,
        advisor_note: advisorNotes[requestId] || '',
      });
      await loadDashboard(selectedCircleId);
      showMsg('Family advice saved.');
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not update advice.', 'error');
    }
  };

  const handleToggleChecklist = async (memberId, itemId, currentVal) => {
    try {
      await familyApi.toggleChecklist(selectedCircleId, {
        member_id: memberId,
        item_id: itemId,
        completed: !currentVal,
      });
      await loadDashboard(selectedCircleId);
    } catch (err) {
      showMsg(err.response?.data?.error || 'Could not update checklist.', 'error');
    }
  };

  const copyInviteCode = (code) => {
    navigator.clipboard?.writeText(code);
    showMsg(`Invite code ${code} copied! Share it with family members.`);
  };

  const pendingTriageCount = (dashboard?.triageRequests || []).filter((r) => r.status === 'pending').length;

  return (
    <>
      <PageHeader
        eyebrow="Consent-First Household Defense"
        title="Family Protection Hub"
        description="Protect your parents, children, and siblings together—with shared scam checks, multilingual safety posters, security checklists, and city-specific alerts."
        actions={
          circles.length > 0 && (
            <select
              className="admin-select"
              aria-label="Select family circle"
              value={selectedCircleId}
              onChange={(e) => setSelectedCircleId(e.target.value)}
            >
              {circles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.memberCount} members)
                </option>
              ))}
            </select>
          )
        }
      />

      {banner.text && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            background: banner.type === 'error' ? '#fef2f2' : '#ecfdf5',
            borderColor: banner.type === 'error' ? '#fecaca' : '#a7f3d0',
            color: banner.type === 'error' ? '#b91c1c' : '#047857',
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          {banner.text}
        </div>
      )}

      {/* Privacy Guarantee Banner */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: '#f0f9ff',
          borderColor: '#bae6fd',
        }}
      >
        <Icon name="shield" size={18} />
        <span style={{ fontSize: 13, color: '#0c4a6e' }}>
          <strong>Consent-First Guarantee:</strong> FraudLens never secretly monitors anyone&apos;s messages or finances. Every member joins voluntarily and controls what they share.
        </span>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={isActive ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ minHeight: 38, padding: '0 14px', fontSize: 13 }}
            >
              {tab.label}
              {tab.id === 'triage' && pendingTriageCount > 0 && (
                <span
                  style={{
                    marginLeft: 6,
                    background: '#dc2626',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '1px 7px',
                    fontSize: 11,
                  }}
                >
                  {pendingTriageCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: FAMILY SHIELD & CONSENT */}
      {activeTab === 'shield' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {dashboard ? (
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18 }}>{dashboard.circle.name}</h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                    Invite Code: <strong>{dashboard.circle.invite_code}</strong> · {dashboard.members.length} participating member(s)
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button variant="secondary" onClick={() => copyInviteCode(dashboard.circle.invite_code)}>
                    Copy Invite Code
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      const link = `${window.location.origin}/family?invite=${encodeURIComponent(dashboard.circle.invite_code)}`;
                      const text = `🛡️ Join our "${dashboard.circle.name}" Family Shield on FraudLens so we can verify suspicious calls/messages together!\n\nTap to join (Invite Code: ${dashboard.circle.invite_code}):\n${link}`;
                      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                    }}
                    style={{
                      padding: '8px 13px',
                      borderRadius: 10,
                      border: 'none',
                      background: '#16a34a',
                      color: '#ffffff',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Share Invite on WhatsApp
                  </button>
                  {dashboard.currentMember?.role === 'organizer' && (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setEditCircleName(dashboard.circle.name);
                        setShowGroupSettings((v) => !v);
                      }}
                    >
                      {showGroupSettings ? 'Close Settings' : 'Group Settings'}
                    </Button>
                  )}
                  <Button variant="primary" onClick={() => setShowAddMember((v) => !v)}>
                    {showAddMember ? 'Cancel' : '+ Add Parent / Member'}
                  </Button>
                </div>
              </div>

              {showGroupSettings && dashboard.currentMember?.role === 'organizer' && (
                <div
                  style={{
                    marginTop: 16,
                    padding: 16,
                    background: '#f8fafc',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 14,
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                  }}
                >
                  <form onSubmit={handleRenameCircle} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', flex: '1 1 320px' }}>
                    <label className="field" style={{ flex: '1 1 220px' }}>
                      <span>Family Group Name</span>
                      <input
                        required
                        value={editCircleName}
                        onChange={(e) => setEditCircleName(e.target.value)}
                        placeholder="Enter family group name"
                      />
                    </label>
                    <Button type="submit" variant="primary">Save Name</Button>
                  </form>
                  <Button
                    type="button"
                    variant="secondary"
                    style={{ color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
                    onClick={handleDeleteCircle}
                  >
                    Delete Family Group
                  </Button>
                </div>
              )}

              {showAddMember && (
                <form
                  onSubmit={handleAddMember}
                  style={{
                    marginTop: 16,
                    padding: 16,
                    background: '#f8fafc',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 12,
                  }}
                >
                  <label className="field">
                    <span>Member Name *</span>
                    <input
                      required
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="e.g., Sunita (Mom)"
                    />
                  </label>
                  <label className="field">
                    <span>Email ID (Mandatory for scam alerts) *</span>
                    <input
                      type="email"
                      required
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="e.g., mom@example.com"
                    />
                  </label>
                  <label className="field">
                    <span>Relation</span>
                    <select value={newMemberRelation} onChange={(e) => setNewMemberRelation(e.target.value)}>
                      <option>Mother</option>
                      <option>Father</option>
                      <option>Spouse</option>
                      <option>Child</option>
                      <option>Sibling</option>
                      <option>Grandparent</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>City (for local scam alerts)</span>
                    <select value={newMemberCity} onChange={(e) => setNewMemberCity(e.target.value)}>
                      <option value="">Select city (optional)</option>
                      {cities.map((c) => (
                        <option key={c.city} value={c.city}>{c.city}</option>
                      ))}
                    </select>
                  </label>
                  <label style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={newMemberConsent}
                      onChange={(e) => setNewMemberConsent(e.target.checked)}
                    />
                    <span>I confirm this family member gave explicit permission to be included in our Family Shield circle.</span>
                  </label>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Button type="submit" variant="primary">Save Member</Button>
                  </div>
                </form>
              )}

              <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                {dashboard.members.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      padding: 14,
                      background: '#fff',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 15 }}>{m.display_name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {m.relation} · {m.role === 'organizer' ? 'Organizer' : 'Member'}{m.city ? ` · ${m.city}` : ''}
                        </div>
                        {m.email && (
                          <div style={{ fontSize: 11.5, color: 'var(--blue)', marginTop: 2 }}>
                            ✉ {m.email}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {(dashboard.currentMember?.role === 'organizer' || dashboard.currentMember?.id === m.id) && (
                          <button
                            type="button"
                            onClick={() => (editingMemberId === m.id ? setEditingMemberId(null) : startEditMember(m))}
                            style={{ border: 0, background: 'transparent', color: 'var(--blue)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                          >
                            {editingMemberId === m.id ? 'Cancel' : 'Edit'}
                          </button>
                        )}
                        {m.role !== 'organizer' && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(m)}
                            style={{ border: 0, background: 'transparent', color: '#dc2626', fontSize: 12, cursor: 'pointer' }}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {editingMemberId === m.id && (
                      <form
                        onSubmit={(e) => handleSaveMemberEdit(e, m.id)}
                        style={{
                          marginTop: 10,
                          padding: 10,
                          borderRadius: 8,
                          background: '#f8fafc',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <label className="field">
                          <span>Member Name *</span>
                          <input
                            required
                            value={editMemberForm.display_name}
                            onChange={(e) => setEditMemberForm((p) => ({ ...p, display_name: e.target.value }))}
                          />
                        </label>
                        <label className="field">
                          <span>Email ID *</span>
                          <input
                            type="email"
                            required
                            value={editMemberForm.email}
                            onChange={(e) => setEditMemberForm((p) => ({ ...p, email: e.target.value }))}
                          />
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <label className="field">
                            <span>Relation</span>
                            <select
                              value={editMemberForm.relation}
                              onChange={(e) => setEditMemberForm((p) => ({ ...p, relation: e.target.value }))}
                            >
                              <option>Organizer</option>
                              <option>Mother</option>
                              <option>Father</option>
                              <option>Parent</option>
                              <option>Spouse</option>
                              <option>Child</option>
                              <option>Sibling</option>
                              <option>Grandparent</option>
                              <option>Family Member</option>
                            </select>
                          </label>
                          <label className="field">
                            <span>City</span>
                            <select
                              value={editMemberForm.city}
                              onChange={(e) => setEditMemberForm((p) => ({ ...p, city: e.target.value }))}
                            >
                              <option value="">None</option>
                              {cities.map((c) => (
                                <option key={c.city} value={c.city}>{c.city}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <Button type="submit" variant="primary" style={{ minHeight: 34, fontSize: 12.5 }}>
                          Save Member
                        </Button>
                      </form>
                    )}

                    <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={m.consent_share_checks}
                          onChange={() => handleToggleConsent(m, 'consent_share_checks')}
                        />
                        <span>Share &ldquo;Check With Family&rdquo; requests</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={m.consent_share_reports}
                          onChange={() => handleToggleConsent(m, 'consent_share_reports')}
                        />
                        <span>Share submitted scam reports with family</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={m.consent_receive_alerts}
                          onChange={() => handleToggleConsent(m, 'consent_receive_alerts')}
                        />
                        <span>Receive city-specific scam alerts</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            !loading && (
              <div className="card" style={{ padding: 20 }}>
                <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>Get Started with Family Shield</h2>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                  Create a private family circle for your household, or join an existing one with an invite code.
                </p>
              </div>
            )
          )}

          {/* Create or Join Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
            <form className="card" style={{ padding: 20 }} onSubmit={handleCreateCircle}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Create a New Family Circle</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="field">
                  <span>Family Circle Name</span>
                  <input
                    required
                    value={circleName}
                    onChange={(e) => setCircleName(e.target.value)}
                    placeholder="e.g., Sharma Family Shield"
                  />
                </label>
                <label className="field">
                  <span>Your Name</span>
                  <input
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Your display name"
                  />
                </label>
                <label className="field">
                  <span>Your Email ID (for family scam alerts)</span>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
                <label className="field">
                  <span>Your City (for local alerts)</span>
                  <select value={ownerCity} onChange={(e) => setOwnerCity(e.target.value)}>
                    <option value="">Select city (optional)</option>
                    {cities.map((c) => (
                      <option key={c.city} value={c.city}>{c.city}</option>
                    ))}
                  </select>
                </label>
                <Button type="submit" variant="primary">Create Family Circle</Button>
              </div>
            </form>

            <form className="card" style={{ padding: 20 }} onSubmit={handleJoinCircle}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Join With Invite Code</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="field">
                  <span>Invite Code</span>
                  <input
                    required
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="e.g., FAM-7K9P2M"
                  />
                </label>
                <label className="field">
                  <span>Your Name *</span>
                  <input
                    required
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder="Your display name"
                  />
                </label>
                <label className="field">
                  <span>Your Email ID (Mandatory) *</span>
                  <input
                    type="email"
                    required
                    value={joinEmail}
                    onChange={(e) => setJoinEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label className="field">
                    <span>Relation</span>
                    <select value={joinRelation} onChange={(e) => setJoinRelation(e.target.value)}>
                      <option>Parent</option>
                      <option>Child</option>
                      <option>Sibling</option>
                      <option>Spouse</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>City</span>
                    <select value={joinCity} onChange={(e) => setJoinCity(e.target.value)}>
                      <option value="">Select city</option>
                      {cities.map((c) => (
                        <option key={c.city} value={c.city}>{c.city}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                  <input type="checkbox" checked={joinShareReports} onChange={(e) => setJoinShareReports(e.target.checked)} />
                  <span>Also share my submitted scam reports with this family</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                  <input type="checkbox" checked={joinConsent} onChange={(e) => setJoinConsent(e.target.checked)} />
                  <span><strong>I consent</strong> to join this family circle and share only what I select.</span>
                </label>
                <Button type="submit" variant="secondary">Join Family Circle</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: CHECK WITH FAMILY */}
      {activeTab === 'triage' && (
        !dashboard ? (
          <div className="card" style={{ padding: 24 }}>
            <p style={{ margin: 0 }}>Create or join a Family Circle in the first tab to use <strong>Check With Family</strong>.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(290px, 380px) 1fr', gap: 18, alignItems: 'start' }}>
            <form className="card" style={{ padding: 20 }} onSubmit={handleSubmitTriage}>
              <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>Ask Family Before Paying</h3>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--muted)' }}>
                Paste any suspicious SMS, WhatsApp message, or UPI request. FraudLens checks it instantly and alerts your family.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="field">
                  <span>Suspicious Message or Call Summary</span>
                  <textarea
                    required
                    rows={4}
                    value={triageMessage}
                    onChange={(e) => setTriageMessage(e.target.value)}
                    placeholder="e.g., Received SMS saying bank KYC expired, click link to update or account blocked today..."
                  />
                </label>
                <label className="field">
                  <span>Suspect UPI ID / Phone / Link (Optional)</span>
                  <input
                    value={triageIdentifier}
                    onChange={(e) => setTriageIdentifier(e.target.value)}
                    placeholder="e.g., refund@okaxis or bit.ly/kyc-now"
                  />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label className="field">
                    <span>Channel</span>
                    <select value={triageChannel} onChange={(e) => setTriageChannel(e.target.value)}>
                      <option>WhatsApp</option>
                      <option>SMS</option>
                      <option>Phone / Video Call</option>
                      <option>UPI App</option>
                      <option>Telegram</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Amount Asked</span>
                    <input
                      value={triageAmount}
                      onChange={(e) => setTriageAmount(e.target.value)}
                      placeholder="e.g., ₹5,000"
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Submitted By / For</span>
                  <select value={triageOnBehalf} onChange={(e) => setTriageOnBehalf(e.target.value)}>
                    <option value="">Myself ({dashboard.currentMember.display_name})</option>
                    {dashboard.members.map((m) => (
                      <option key={m.id} value={m.display_name}>{m.display_name} ({m.relation})</option>
                    ))}
                  </select>
                </label>
                <Button type="submit" variant="primary" disabled={triageSubmitting}>
                  {triageSubmitting ? 'Analyzing…' : 'Send to Family & Analyze'}
                </Button>
              </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {dashboard.triageRequests.length === 0 ? (
                <div className="card" style={{ padding: 24, color: 'var(--muted)' }}>
                  No suspicious messages shared yet. When a family member clicks <strong>Check With Family</strong>, it will appear here with instant risk analysis.
                </div>
              ) : (
                dashboard.triageRequests.map((req) => {
                  const risk = RISK_STYLES[req.auto_risk_level] || RISK_STYLES.Medium;
                  const st = STATUS_LABELS[req.status] || STATUS_LABELS.pending;
                  return (
                    <div key={req.id} className="card" style={{ padding: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <div>
                          <strong>{req.requester_name}</strong>{' '}
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                            via {req.channel}{req.amount_requested ? ` · Asked: ${req.amount_requested}` : ''}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span
                            style={{
                              background: risk.bg,
                              color: risk.color,
                              border: `1px solid ${risk.border}`,
                              padding: '2px 9px',
                              borderRadius: 999,
                              fontSize: 11.5,
                              fontWeight: 700,
                            }}
                          >
                            Auto Risk: {req.auto_risk_level} ({req.auto_category})
                          </span>
                          <span className={`flag ${st.cls}`}>{st.label}</span>
                        </div>
                      </div>

                      <p style={{ margin: '10px 0', fontSize: 13.5, background: '#f8fafc', padding: 10, borderRadius: 8 }}>
                        {req.message_text}
                      </p>

                      {req.identifier && (
                        <div style={{ fontSize: 12, marginBottom: 8 }}>
                          <strong>Identifier:</strong> <code>{req.identifier}</code>
                        </div>
                      )}

                      <ul style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 12.5, color: 'var(--muted)' }}>
                        {(req.auto_findings || []).map((f, idx) => (
                          <li key={idx}>{f}</li>
                        ))}
                      </ul>

                      {req.advisor_note && (
                        <div style={{ fontSize: 12.5, padding: '8px 10px', background: '#eff6ff', borderRadius: 8, marginBottom: 10 }}>
                          <strong>{req.advisor_name} advised:</strong> {req.advisor_note}
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <input
                          style={{ flex: '1 1 200px', minHeight: 34, padding: '4px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                          placeholder="Add quick family advice (e.g., Do not pay, this is fake KYC)..."
                          value={advisorNotes[req.id] || ''}
                          onChange={(e) => setAdvisorNotes((p) => ({ ...p, [req.id]: e.target.value }))}
                        />
                        <Button variant="secondary" onClick={() => handleResolveTriage(req.id, 'safe')}>Mark Safe</Button>
                        <Button variant="secondary" onClick={() => handleResolveTriage(req.id, 'suspicious')}>Suspicious</Button>
                        <Button variant="primary" onClick={() => handleResolveTriage(req.id, 'scam_confirmed')}>Confirm Scam</Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )
      )}

      {/* TAB 3: SAFETY POSTERS (PROTECT YOUR PARENTS) */}
      {activeTab === 'posters' && (
        <FamilyPosterGenerator banks={catalogs.banks} posterContent={catalogs.posterContent} />
      )}

      {/* TAB 4: FAMILY SAFETY CHECKLIST */}
      {activeTab === 'checklist' && (
        !dashboard ? (
          <div className="card" style={{ padding: 24 }}>
            <p style={{ margin: 0 }}>Create or join a Family Circle first to track your household&apos;s cyber-safety readiness.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>Family Cyber-Safety Readiness</h3>
                <strong style={{ fontSize: 18, color: 'var(--blue)' }}>{dashboard.checklist.readinessScore}%</strong>
              </div>
              <div style={{ height: 10, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${dashboard.checklist.readinessScore}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #1668e3, #16c8d8)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
              {dashboard.checklist.byMember.map((mem) => (
                <div key={mem.memberId} className="card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div>
                      <strong style={{ fontSize: 15 }}>{mem.displayName}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{mem.relation}</div>
                    </div>
                    <span className="flag ready">
                      {mem.completedCount}/{mem.totalCount} ({mem.percentage}%)
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {dashboard.checklist.catalog.map((item) => {
                      const done = mem.completedIds.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 10,
                            padding: 10,
                            borderRadius: 8,
                            border: '1px solid var(--border)',
                            background: done ? '#f0fdf4' : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() => handleToggleChecklist(mem.memberId, item.id, done)}
                            style={{ marginTop: 3 }}
                          />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 700 }}>{item.title}</div>
                            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{item.detail}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}

      {/* TAB 5: CITY ALERTS & SHARED REPORTS */}
      {activeTab === 'alerts' && (
        !dashboard ? (
          <div className="card" style={{ padding: 24 }}>
            <p style={{ margin: 0 }}>Create or join a Family Circle to view city-specific alerts and consented scam reports.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>City-Specific Scam Alerts for Your Family</h3>
              {dashboard.cityAlerts.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                  Add a city to your family members in the <strong>Family Shield</strong> tab to receive localized scam surge alerts.
                </p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                  {dashboard.cityAlerts.map((ca) => (
                    <div key={ca.city} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{ca.city}, {ca.state}</strong>
                        <span className={ca.riskLevel === 'High Surge' ? 'flag danger' : 'flag warn'}>{ca.riskLevel}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                        Protecting: {ca.affectedMembers.join(', ')}
                      </div>
                      <div style={{ fontSize: 13, marginTop: 8 }}>
                        <strong>Top Scam:</strong> {ca.topScam} ({ca.totalSignals} signals)
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '6px 0 0' }}>{ca.safetyTip}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Emerging Fraud Trend Alerts</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(dashboard.surgeAlerts || []).map((al) => (
                  <div key={al.id} style={{ padding: 12, borderRadius: 10, background: '#fff7ed', border: '1px solid #fed7aa' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontSize: 14, color: '#9a3412' }}>{al.title}</strong>
                      <span className="flag danger">{al.region || 'Pan-India'}</span>
                    </div>
                    <p style={{ margin: '6px 0 0', fontSize: 13, color: '#7c2d12' }}>{al.message}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>Consented Family Scam Reports</h3>
              <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--muted)' }}>
                Only reports from family members who enabled &ldquo;Share submitted scam reports&rdquo; appear here.
              </p>
              {dashboard.sharedReports.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>No shared scam reports from consenting members yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {dashboard.sharedReports.map((rep) => (
                    <div key={rep.public_reference} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <strong>{rep.public_reference} · {rep.title}</strong>
                        <span className="flag">{rep.memberName}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                        {rep.fraud_category} · {rep.platform} · Loss: {rep.loss_range}
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: 13 }}>{rep.sanitized_description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      )}
    </>
  );
}
