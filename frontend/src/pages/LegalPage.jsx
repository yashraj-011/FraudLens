import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { legalApi } from '../services/api';

const TABS = [
  { id: 'privacy', label: 'Privacy Policy (DPDP Act)' },
  { id: 'terms', label: 'Terms of Use & Disclaimer' },
  { id: 'data', label: 'Data & Moderation Policy' },
  { id: 'grievance', label: 'Grievance & Takedown' },
];

export default function LegalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { profileEmail } = useAuth();
  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'privacy';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Grievance form state
  const [requestType, setRequestType] = useState('Content Takedown / Redaction');
  const [targetRef, setTargetRef] = useState('');
  const [email, setEmail] = useState(profileEmail || '');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const qTab = searchParams.get('tab');
    if (qTab && TABS.some((t) => t.id === qTab)) {
      setActiveTab(qTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (profileEmail && !email) setEmail(profileEmail);
  }, [profileEmail, email]);

  const switchTab = (id) => {
    setActiveTab(id);
    setSearchParams({ tab: id });
  };

  const handleSubmitGrievance = async (e) => {
    e.preventDefault();
    setFormError('');
    setTicket(null);
    if (!email.trim() || reason.trim().length < 10) {
      setFormError('Please enter your email address and explain your request (at least 10 characters).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await legalApi.submitGrievance({
        request_type: requestType,
        target_reference: targetRef,
        requester_email: email.trim(),
        reason: reason.trim(),
      });
      if (res.data?.success) {
        setTicket(res.data.data);
        setTargetRef('');
        setReason('');
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Could not submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Governance & Trust"
        title="Legal & Compliance"
        description="Privacy commitments, Terms of Use, data handling safeguards, and Grievance Redressal under Indian law."
      />

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`admin-tab-btn${activeTab === t.id ? ' active' : ''}`}
            onClick={() => switchTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Tab 1: Privacy Policy (DPDP Act 2023) */}
      {activeTab === 'privacy' && (
        <section className="panel" style={{ padding: '24px 28px', lineHeight: 1.7, fontSize: 14, color: 'var(--ink)' }}>
          <span className="flag">Aligned with Digital Personal Data Protection (DPDP) Act, 2023</span>
          <h2 style={{ marginTop: 12, fontSize: 20 }}>Privacy Policy</h2>
          <p style={{ color: 'var(--muted)', fontSize: 12 }}>Last updated: December 2026</p>

          <h3 style={{ fontSize: 15, marginTop: 18 }}>1. Data We Collect</h3>
          <ul>
            <li><strong>Account Information:</strong> Your name and email address when you sign up via Email or Google OAuth (managed securely via Supabase Auth).</li>
            <li><strong>Incident Reports:</strong> Fraud category, platform, date, loss range, and narrative descriptions you voluntarily submit.</li>
            <li><strong>Learning &amp; Utility Preferences:</strong> Digital Sensitization lesson progress, saved safety checklist ticks, and language preference.</li>
          </ul>

          <h3 style={{ fontSize: 15, marginTop: 18 }}>2. Data We NEVER Collect</h3>
          <p>
            FraudLens <strong>never</strong> asks for or stores bank passwords, UPI PINs, OTPs, CVV numbers, debit/credit card numbers, or government ID numbers (Aadhaar/PAN). Our automated PII sanitizer actively strips phone numbers, emails, and card patterns from narratives before any summary is displayed.
          </p>

          <h3 style={{ fontSize: 15, marginTop: 18 }}>3. Your Rights Under the DPDP Act, 2023</h3>
          <ul>
            <li><strong>Right to Access &amp; Correction:</strong> You can view your submitted reports in <em>My Reports</em> and update your profile in <em>Settings</em>.</li>
            <li><strong>Right to Erasure &amp; Withdraw Consent:</strong> You may request deletion of any submitted report or your entire account at any time using the <strong>Grievance &amp; Takedown</strong> tab.</li>
            <li><strong>Children’s Safety:</strong> The Children’s Digital Sensitization track collects no public messaging, no open uploads, and no exact birth dates.</li>
          </ul>
        </section>
      )}

      {/* ── Tab 2: Terms of Use & Platform Disclaimer */}
      {activeTab === 'terms' && (
        <section className="panel" style={{ padding: '24px 28px', lineHeight: 1.7, fontSize: 14, color: 'var(--ink)' }}>
          <span className="flag">Platform Terms &amp; Legal Notice</span>
          <h2 style={{ marginTop: 12, fontSize: 20 }}>Terms of Use &amp; Platform Disclaimer</h2>

          <div className="admin-note" style={{ margin: '14px 0 18px' }}>
            <Icon name="alert" />
            <p>
              <strong>Important Notice:</strong> FraudLens is an independent cyber-fraud awareness and pattern-intelligence platform—<strong>not</strong> a government agency, police department, RBI unit, or bank. For urgent financial cyber fraud in India, call <strong>1930</strong> or file an official complaint at <strong>cybercrime.gov.in</strong>.
            </p>
          </div>

          <h3 style={{ fontSize: 15, marginTop: 16 }}>1. Unverified User-Submitted Content</h3>
          <p>
            All incident reports, similarity scores, and Scam Checker results are generated from user-submitted records that are <strong>not 100% verified or guaranteed to be true</strong>. Similarity scores compare structural attributes (category, platform, stages) and do not constitute proof of guilt, criminal liability, or legal advice.
          </p>

          <h3 style={{ fontSize: 15, marginTop: 16 }}>2. Complaint Dossier</h3>
          <p>
            The Complaint Dossier feature helps you organize your facts and cites commonly applicable Indian statutes (IT Act, 2000 &amp; BNS, 2023) for convenience. Final legal sections in an FIR are determined solely by the investigating police officer.
          </p>

          <h3 style={{ fontSize: 15, marginTop: 16 }}>3. Prohibited Conduct</h3>
          <ul>
            <li>Submitting intentionally false, malicious, or defamatory reports to harass individuals or businesses.</li>
            <li>Uploading private personal details (doxxing), intimate imagery, or unredacted banking credentials.</li>
            <li>Attempting to bypass moderation controls, authentication, or rate limits.</li>
          </ul>
        </section>
      )}

      {/* ── Tab 3: Data Handling & Moderation Policy */}
      {activeTab === 'data' && (
        <section className="panel" style={{ padding: '24px 28px', lineHeight: 1.7, fontSize: 14, color: 'var(--ink)' }}>
          <span className="flag">Privacy-First Architecture</span>
          <h2 style={{ marginTop: 12, fontSize: 20 }}>Data Handling &amp; Moderation Policy</h2>

          <h3 style={{ fontSize: 15, marginTop: 16 }}>1. Private vs. Community-Screened Reports</h3>
          <p>
            Reports submitted without sharing consent remain strictly <strong>private</strong> and isolated to the submitter’s authenticated session. Reports submitted with sharing consent enter a <strong>moderation queue</strong> and are screened for PII before any anonymized summary becomes visible.
          </p>

          <h3 style={{ fontSize: 15, marginTop: 16 }}>2. Automated PII Redaction &amp; Audit Logging</h3>
          <p>
            Every report passes through our automated sanitizer (`[REDACTED_PHONE]`, `[REDACTED_EMAIL]`, `[REDACTED_CARD]`). All moderator actions (redaction, publish, hide, delete) are logged in an immutable audit log for accountability.
          </p>

          <h3 style={{ fontSize: 15, marginTop: 16 }}>3. Database Security</h3>
          <p>
            Application tables are protected with PostgreSQL <strong>Row-Level Security (RLS)</strong> on Supabase, JWT authentication on protected API routes, and server-side RBAC for all administrative endpoints.
          </p>
        </section>
      )}

      {/* ── Tab 4: Grievance Redressal & Takedown (IT Rules 2021) */}
      {activeTab === 'grievance' && (
        <section className="panel" style={{ padding: '24px 28px', fontSize: 14, color: 'var(--ink)' }}>
          <span className="flag">IT (Intermediary Guidelines) Rules, 2021</span>
          <h2 style={{ marginTop: 12, fontSize: 20 }}>Grievance Officer &amp; Takedown Request</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
            If you believe a community report contains your personal information, is inaccurate, or you wish to request data erasure under the DPDP Act, submit a request below. We acknowledge grievances within <strong>24 hours</strong> and resolve takedown/erasure requests within <strong>72 hours</strong>.
          </p>

          <div style={{ padding: '14px 16px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)', margin: '16px 0 20px', fontSize: 13 }}>
            <strong>Designated Grievance Officer:</strong> Yashraj Jadhav (Platform Administrator)<br />
            <strong>Email:</strong> jadhavyashraj510@gmail.com<br />
            <strong>Response SLA:</strong> Acknowledgement within 24 hours · Resolution within 72 hours
          </div>

          <form onSubmit={handleSubmitGrievance} className="admin-alert-form">
            <label style={{ fontSize: 13, fontWeight: 600 }}>Request Type</label>
            <select
              className="admin-select"
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
            >
              <option>Content Takedown / Redaction</option>
              <option>Account &amp; Data Erasure (DPDP Act)</option>
              <option>Report Inaccuracy / Correction</option>
              <option>General Legal / Compliance Inquiry</option>
            </select>

            <label style={{ fontSize: 13, fontWeight: 600 }}>Report Reference ID (optional)</label>
            <input
              className="search-input"
              placeholder="e.g. FL-25-XXXX (if applicable)"
              value={targetRef}
              onChange={(e) => setTargetRef(e.target.value)}
            />

            <label style={{ fontSize: 13, fontWeight: 600 }}>Your Email Address *</label>
            <input
              type="email"
              className="search-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label style={{ fontSize: 13, fontWeight: 600 }}>Details of Your Request *</label>
            <textarea
              rows={4}
              placeholder="Describe the content to redact/remove or the data erasure you are requesting…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              style={{
                width: '100%', padding: '10px 12px', border: '1px solid var(--border)',
                borderRadius: 8, fontSize: 13, lineHeight: 1.6, resize: 'vertical',
                fontFamily: 'inherit', color: 'var(--ink)', boxSizing: 'border-box',
              }}
              required
            />

            {formError && <p style={{ color: '#c0392b', fontSize: 13, margin: 0 }}>{formError}</p>}

            {ticket && (
              <div style={{ padding: '12px 14px', borderRadius: 8, background: '#eefaf3', border: '1px solid #b7ebc9', color: '#1a7f4b', fontSize: 13 }}>
                <strong>✓ Grievance Request Logged</strong> — Reference ID: <code>{ticket.id}</code>. Our Grievance Officer will review and respond to <strong>{ticket.requester_email}</strong>.
              </div>
            )}

            <div>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Grievance / Takedown Request'}
              </Button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}
