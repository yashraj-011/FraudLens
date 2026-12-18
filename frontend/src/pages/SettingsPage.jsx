import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../context/IncidentContext';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, isAdmin, profileName, profileEmail, updateProfile, updatePassword, signOut } = useAuth();
  const { updateProfileName } = useIncidents();

  const [nameInput, setNameInput] = useState(profileName);
  const [notificationPref, setNotificationPref] = useState('Important safety updates only');
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdStatus, setPwdStatus] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdStatus('');
    if (newPassword.length < 6) {
      setPwdStatus('Password must be at least 6 characters.');
      return;
    }
    setPwdSaving(true);
    const { error } = await updatePassword(newPassword);
    setPwdSaving(false);
    if (error) {
      setPwdStatus(error.message);
    } else {
      setNewPassword('');
      setPwdStatus('✓ Password updated successfully.');
    }
  };

  useEffect(() => {
    if (profileName) setNameInput(profileName);
  }, [profileName]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    setSaving(true);
    setErrorMsg('');
    const { error } = await updateProfile({ full_name: nameInput.trim() });
    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      updateProfileName(nameInput.trim());
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Manage your FraudLens account profile, notifications, and access controls."
        actions={
          <Button variant="secondary" onClick={handleSignOut}>
            Sign out
          </Button>
        }
      />

      <div className="settings-grid">
        {/* Profile Preferences */}
        <section className="panel settings-panel">
          <h2>Profile preferences</h2>
          <form onSubmit={handleSave}>
            {profileEmail && (
              <label className="field" style={{ marginBottom: 15 }}>
                <span>Account email</span>
                <input value={profileEmail} disabled style={{ opacity: 0.7, cursor: 'not-allowed' }} />
              </label>
            )}

            <label className="field" style={{ marginBottom: 15 }}>
              <span>Display name</span>
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Arjun Kumar"
              />
            </label>

            <label className="field" style={{ marginBottom: 15 }}>
              <span>Email notifications</span>
              <select
                value={notificationPref}
                onChange={(e) => setNotificationPref(e.target.value)}
              >
                <option>Important safety updates only</option>
                <option>All updates</option>
                <option>None</option>
              </select>
            </label>

            {errorMsg && (
              <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>{errorMsg}</p>
            )}

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : savedNotice ? 'Preferences saved!' : 'Save preferences'}
            </Button>
          </form>

          <hr style={{ margin: '22px 0', border: 0, borderTop: '1px solid var(--border)' }} />
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Change password</h3>
          <form onSubmit={handlePasswordChange}>
            <label className="field" style={{ marginBottom: 12 }}>
              <span>New password</span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter at least 6 characters"
              />
            </label>
            {pwdStatus && (
              <p style={{ fontSize: 12, marginBottom: 10, color: pwdStatus.startsWith('✓') ? '#1a7f4b' : 'var(--danger)' }}>
                {pwdStatus}
              </p>
            )}
            <Button type="submit" variant="secondary" disabled={pwdSaving}>
              {pwdSaving ? 'Updating...' : 'Update password'}
            </Button>
          </form>
        </section>

        {/* Privacy & Data Links */}
        <section className="panel settings-panel">
          <h2>Privacy & data</h2>
          <p>Review how report state and privacy screening are represented in FraudLens.</p>

          <button
            type="button"
            className="settings-link"
            onClick={() => alert('Privacy Controls: All unreviewed reports are marked private by default with PII scrubbing before any pattern aggregation.')}
          >
            <span>
              <Icon name="lock" />
              <b>Privacy controls</b>
            </span>
            <Icon name="chevron" />
          </button>

          <button
            type="button"
            className="settings-link"
            onClick={() => alert('Data Policy: Reports never store OTPs, UPI PINs, passwords, or full credit cards. Summaries are sanitized to protect reporters.')}
          >
            <span>
              <Icon name="file" />
              <b>Report data policy</b>
            </span>
            <Icon name="chevron" />
          </button>

          {isAdmin && (
            <button
              type="button"
              className="settings-link"
              onClick={() => navigate('/admin')}
            >
              <span>
                <Icon name="shield" />
                <b>Open admin console</b>
              </span>
              <Icon name="chevron" />
            </button>
          )}
        </section>
      </div>
    </>
  );
}

