import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import ComplaintDossierModal from '../components/complaint/ComplaintDossierModal';
import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../context/IncidentContext';
import { incidentApi } from '../services/api';

export default function MyReportsPage() {
  const navigate = useNavigate();
  const { profileName, profileEmail } = useAuth();
  const { userReports, selectReport } = useIncidents();
  const [selectedIncidentForDossier, setSelectedIncidentForDossier] = useState(null);

  const initials = profileName
    ? profileName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'U';

  const handleOpenDossier = async (r) => {
    if (r.fullReport) {
      setSelectedIncidentForDossier(r.fullReport);
      return;
    }

    try {
      const res = await incidentApi.getById(r.id);
      if (res.data?.success && res.data.data) {
        setSelectedIncidentForDossier(res.data.data);
        return;
      }
    } catch {
      // Fall back to summary fields if API fetch fails
    }

    setSelectedIncidentForDossier({
      id: r.id,
      public_reference: r.id,
      fraud_category: r.cat,
      title: r.title || `${r.cat} Incident (${r.id})`,
      loss_range: 'Not specified',
      incident_date: r.date === 'Today' ? new Date().toISOString().split('T')[0] : '',
      platform: 'Not specified',
      description: `Reported ${r.cat} incident (${r.id}).`,
      actions_taken: 'None reported yet.',
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Private workspace"
        title="My reports"
        description="Review your sample report history, matches, and available safety guidance."
        actions={
          <Button onClick={() => navigate('/report')} icon="plus">
            New report
          </Button>
        }
      />

      {/* Account Banner */}
      <div className="account-banner">
        <div className="avatar-large">{initials}</div>
        <div>
          <strong>{profileName}</strong>
          <span>{profileEmail ? `${profileEmail} · ` : ''}{userReports.length} reports</span>
        </div>
        <div>
          <Icon name="lock" />
          <span>
            <strong>Private area</strong>
            <small>Protected by your FraudLens account</small>
          </span>
        </div>
      </div>

      {/* Reports Table */}
      <section className="panel reports-table">
        <div className="table-head">
          <span>Report</span>
          <span>Submitted</span>
          <span>Status</span>
          <span>Matches</span>
          <span>Actions</span>
        </div>

        {userReports.map((r, i) => (
          <div className="table-row" key={r.id}>
            <span>
              <b>{r.id}</b>
              <small>{r.cat}</small>
            </span>
            <span>{r.date}</span>
            <span>
              <i className={r.status.includes('ready') ? 'ready' : ''} />
              {r.status}
            </span>
            <span>
              <b>{r.matches}</b> similar incidents
            </span>
            <span className="table-actions-cell">
              <button
                type="button"
                className="btn-action-primary"
                onClick={() => handleOpenDossier(r)}
                title="Export Police & Bank Complaint Dossier"
              >
                <Icon name="printer" size={13} /> Export Dossier
              </button>
              <button
                type="button"
                onClick={async () => {
                  await selectReport(r);
                  navigate('/matches');
                }}
              >
                View
              </button>
            </span>
          </div>
        ))}

        {userReports.length === 0 && (
          <div className="empty-state">
            <Icon name="file" size={28} />
            <h3>No reports submitted yet</h3>
            <p>Reports you submit under your account will appear here.</p>
          </div>
        )}
      </section>

      {/* Policy Card */}
      <div className="report-policy">
        <Icon name="info" />
        <div>
          <strong>About report controls</strong>
          <p>
            In a production service, requests to view or delete a report would follow the platform’s documented data-handling policy. Private reports are strictly isolated to submitter sessions.
          </p>
        </div>
        <Button variant="secondary" onClick={() => navigate('/legal?tab=data')}>
          Review data policy
        </Button>
      </div>

      {/* Complaint Dossier Modal */}
      <ComplaintDossierModal
        incident={selectedIncidentForDossier}
        isOpen={!!selectedIncidentForDossier}
        onClose={() => setSelectedIncidentForDossier(null)}
      />
    </>
  );
}

