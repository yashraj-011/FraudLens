import React, { useState, useEffect } from 'react';
import Icon from '../common/Icon';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';

// ─── Dynamic Legal Profile by Fraud Category (Indian Cyber Law) ────
function getLegalProfile(category, hasFinancialLoss, suspectUpi) {
  const cat = (category || '').toLowerCase();

  let provisions;
  let bannerSections;

  if (cat.includes('blackmail') || cat.includes('extortion')) {
    bannerSections = 'Sections 308 & 351 of the Bharatiya Nyaya Sanhita (BNS) 2023, and Sections 66D / 66E / 67 of the Information Technology Act 2000';
    provisions = [
      { title: 'Section 308, Bharatiya Nyaya Sanhita, 2023 (Sec 384 IPC)', detail: 'Extortion by putting any person in fear of injury or reputational harm to induce delivery of money or property.' },
      { title: 'Section 351, Bharatiya Nyaya Sanhita, 2023 (Sec 506 IPC)', detail: 'Criminal intimidation through threats of harm or publication of private content.' },
      { title: 'Section 66E, Information Technology Act, 2000', detail: 'Violation of privacy by capturing, publishing, or transmitting private images without consent (where applicable).' },
      { title: 'Section 67 / 67A, Information Technology Act, 2000', detail: 'Publishing or transmitting obscene or sexually explicit material in electronic form (where applicable).' },
      { title: 'Section 66D, Information Technology Act, 2000', detail: 'Cheating by personation using a computer resource or communication device.' },
    ];
  } else if (cat.includes('phishing')) {
    bannerSections = 'Sections 66, 66C, and 66D of the Information Technology Act 2000, and Section 318(4) of the Bharatiya Nyaya Sanhita (BNS) 2023';
    provisions = [
      { title: 'Section 66C, Information Technology Act, 2000', detail: 'Identity theft and fraudulent/dishonest use of electronic signature, password, OTP, or unique identification feature.' },
      { title: 'Section 66D, Information Technology Act, 2000', detail: 'Cheating by personation using a computer resource (fake bank/service portals or spoofed messages).' },
      { title: 'Section 66, Information Technology Act, 2000', detail: 'Computer-related offences involving unauthorized access or credential harvesting.' },
      { title: 'Section 318(4), Bharatiya Nyaya Sanhita, 2023 (Sec 420 IPC)', detail: 'Cheating and dishonestly inducing delivery of property or funds.' },
    ];
  } else if (cat.includes('identity')) {
    bannerSections = 'Sections 66C and 66D of the Information Technology Act 2000, and Sections 319(2) & 336(3) of the Bharatiya Nyaya Sanhita (BNS) 2023';
    provisions = [
      { title: 'Section 66C, Information Technology Act, 2000', detail: 'Fraudulent or dishonest use of another person’s electronic signature, password, Aadhaar/PAN, or unique identification feature.' },
      { title: 'Section 66D, Information Technology Act, 2000', detail: 'Cheating by personation by means of any communication device or computer resource.' },
      { title: 'Section 319(2), Bharatiya Nyaya Sanhita, 2023 (Sec 419 IPC)', detail: 'Punishment for cheating by personation.' },
      { title: 'Section 336(3), Bharatiya Nyaya Sanhita, 2023 (Sec 468 IPC)', detail: 'Forgery for the purpose of cheating using forged digital/identity records.' },
    ];
  } else {
    bannerSections = 'Sections 66C and 66D of the Information Technology Act 2000, and Section 318(4) of the Bharatiya Nyaya Sanhita (BNS) 2023';
    provisions = [
      { title: 'Section 66D, Information Technology Act, 2000', detail: 'Cheating by personation by using a computer resource (cognizable offence, imprisonment up to 3 years and fine).' },
      { title: 'Section 66C, Information Technology Act, 2000', detail: 'Identity theft and fraudulent use of digital credentials, payment handles, or unique identification features.' },
      { title: 'Section 318(4), Bharatiya Nyaya Sanhita, 2023 (Sec 420 IPC)', detail: 'Cheating and dishonestly inducing delivery of property or financial transfers.' },
      { title: 'Section 319(2), Bharatiya Nyaya Sanhita, 2023 (Sec 419 IPC)', detail: 'Cheating by personation through fake profiles, websites, or impersonated representatives.' },
    ];
  }

  const prayers = hasFinancialLoss
    ? [
        {
          label: 'URGENT LIEN MARKING',
          text: `Issue an immediate directive to the beneficiary bank to place a DEBIT FREEZE / LIEN on the funds in the suspect beneficiary account${suspectUpi ? ` (${suspectUpi})` : ''} under Section 102 CrPC / Section 107 BNSS.`,
        },
        {
          label: '1930 CITIZEN FINANCIAL FRAUD REPORTING SYSTEM',
          text: 'Transmit this incident dossier to the CFCFRMS nodal banking network to trace and freeze subsequent mule hops.',
        },
        {
          label: 'FIR REGISTRATION',
          text: 'Register a formal First Information Report (FIR) under the aforementioned sections of the Information Technology Act, 2000 and BNS, 2023.',
        },
        {
          label: 'ACKNOWLEDGEMENT',
          text: 'Issue an official Acknowledgement Number and copy of the General Diary (GD) entry to the complainant.',
        },
      ]
    : [
        {
          label: 'DIGITAL EVIDENCE & LOG PRESERVATION',
          text: 'Issue a notice under Section 91 CrPC / Section 94 BNSS to the concerned platform/telecom provider to preserve suspect account logs, IP records, and communication metadata.',
        },
        {
          label: 'NATIONAL CYBERCRIME PORTAL',
          text: 'Record this attempted fraud / harassment on cybercrime.gov.in to flag the suspect handles and prevent further victimization.',
        },
        {
          label: 'FIR / NCR REGISTRATION',
          text: 'Register a formal FIR or Non-Cognizable Report (NCR) under the applicable sections of the Information Technology Act, 2000 and BNS, 2023.',
        },
        {
          label: 'ACKNOWLEDGEMENT',
          text: 'Issue an official Acknowledgement Number and copy of the General Diary (GD) entry to the complainant.',
        },
      ];

  return { bannerSections, provisions, prayers };
}

export default function ComplaintDossierModal({ incident, isOpen, onClose }) {
  const { user, profileName, profileEmail, isAuthenticated } = useAuth();
  const storageKey = `fraudlens_dossier_profile_${user?.id || 'guest'}`;

  const loadSavedProfile = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  // Local state for customizable fields (kept strictly in browser memory/localStorage)
  const [complainantName, setComplainantName] = useState(() => loadSavedProfile().complainantName || '');
  const [complainantPhone, setComplainantPhone] = useState(() => loadSavedProfile().complainantPhone || '');
  const [complainantEmail, setComplainantEmail] = useState(() => loadSavedProfile().complainantEmail || '');
  const [complainantCity, setComplainantCity] = useState(() => loadSavedProfile().complainantCity || '');
  const [complainantState, setComplainantState] = useState(() => loadSavedProfile().complainantState || '');
  const [policeStation, setPoliceStation] = useState(() => loadSavedProfile().policeStation || '');

  const [bankName, setBankName] = useState(() => loadSavedProfile().bankName || '');
  const [accountLast4, setAccountLast4] = useState(() => loadSavedProfile().accountLast4 || '');
  const [transactionUtr, setTransactionUtr] = useState('');
  const [transactionDate, setTransactionDate] = useState('');
  const [suspectUpi, setSuspectUpi] = useState('');
  const [suspectHandles, setSuspectHandles] = useState('');

  const [activeTab, setActiveTab] = useState('preview');
  const [copied, setCopied] = useState(false);

  // Sync authenticated user profile & incident date whenever modal opens
  useEffect(() => {
    if (isOpen && incident) {
      setTransactionDate(incident.incident_date || new Date().toISOString().split('T')[0]);
      if (isAuthenticated) {
        if (profileName && !complainantName) setComplainantName(profileName);
        if (profileEmail && !complainantEmail) setComplainantEmail(profileEmail);
      }
    }
  }, [isOpen, incident, isAuthenticated, profileName, profileEmail]);

  // Persist personal/bank profile locally in browser for convenience across reports
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          complainantName,
          complainantPhone,
          complainantEmail,
          complainantCity,
          complainantState,
          policeStation,
          bankName,
          accountLast4,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, complainantName, complainantPhone, complainantEmail, complainantCity, complainantState, policeStation, bankName, accountLast4]);

  // Close modal on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !incident) return null;

  // Normalization from actual submitted incident
  const publicRef = incident.public_reference || incident.id || 'N/A';
  const category = incident.fraud_category || 'Online Fraud';
  const platform = incident.platform || 'Not specified';
  const lossAmount = incident.loss_range && incident.loss_range !== 'None' ? incident.loss_range : 'Not specified / No financial loss';
  const title = incident.title || 'Reported Fraud Incident';

  const narrative =
    incident.sanitized_description ||
    incident.description ||
    [incident.start_description, incident.progression_description, incident.conclusion_description]
      .filter(Boolean)
      .join(' ') ||
    'No detailed narrative provided.';

  const actions = incident.actions_taken || 'None reported yet.';

  const disp = (val, fallback = '[Not provided]') => (val && val.trim() ? val : fallback);

  const hasFinancialLoss = Boolean(incident.loss_range && incident.loss_range !== 'None' && !incident.loss_range.toLowerCase().includes('no financial'));
  const legalProfile = getLegalProfile(category, hasFinancialLoss, suspectUpi);

  // Build plain text for cybercrime.gov.in portal paste
  const generateDossierText = () => {
    return `================================================================================
FORMAL CYBER CRIME COMPLAINT DOSSIER & POLICE / BANK REPORT
Prepared for: National Cyber Crime Reporting Portal (cybercrime.gov.in / 1930)
& Bank Nodal Grievance Redressal Officer
Reference Number: ${publicRef}
Generated on: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
Platform: FraudLens Pattern Intelligence Engine
================================================================================

1. COMPLAINANT PARTICULARS
--------------------------------------------------------------------------------
Complainant Name     : ${disp(complainantName)}
Mobile Number        : ${disp(complainantPhone)}
Email Address        : ${disp(complainantEmail)}
Residence / City     : ${[complainantCity, complainantState].filter(Boolean).join(', ') || '[Not provided]'}
Target Police Station: ${disp(policeStation)}

2. INCIDENT CLASSIFICATION & DETAILS
--------------------------------------------------------------------------------
Category of Incident : ${category}
Platform of Contact  : ${platform}
Approx. Date / Time  : ${disp(transactionDate)}
Incident Title       : ${title}
FraudLens Cluster Ref: ${publicRef}

3. FINANCIAL DISPUTE & SUSPECT BENEFICIARY ACCOUNT (FOR LIEN / FREEZE)
--------------------------------------------------------------------------------
Total Disputed Loss  : ${lossAmount}
Complainant Bank     : ${bankName ? `${bankName}${accountLast4 ? ` (A/C ending: ${accountLast4})` : ''}` : '[Not provided]'}
Transaction Ref/UTR  : ${disp(transactionUtr)}
Suspect UPI / VPA    : ${disp(suspectUpi)}
Suspect Phone/Handles: ${disp(suspectHandles)}

4. CHRONOLOGICAL SUMMARY & SEQUENCE OF EVENTS
--------------------------------------------------------------------------------
${[
  incident.start_description ? `Initial Approach : ${incident.start_description}` : null,
  incident.progression_description ? `Progression      : ${incident.progression_description}` : null,
  incident.conclusion_description ? `Conclusion       : ${incident.conclusion_description}` : null,
].filter(Boolean).join('\n')}${incident.start_description || incident.progression_description || incident.conclusion_description ? '\n\n' : ''}Narrative:
${narrative}

Actions Already Taken:
${actions}

5. RELEVANT STATUTORY PROVISIONS FOR POLICE FIR (${category.toUpperCase()})
--------------------------------------------------------------------------------
${legalProfile.provisions.map((p) => `- ${p.title}: ${p.detail}`).join('\n')}

6. FORMAL PRAYER FOR RELIEF
--------------------------------------------------------------------------------
${legalProfile.prayers.map((p, idx) => `${idx + 1}. ${p.label}: ${p.text}`).join('\n')}

I hereby affirm that the facts stated above are true to the best of my knowledge and belief.

Complainant Signature: _______________________
Date: ${new Date().toLocaleDateString('en-IN')}
Place: ${complainantCity || '_______________________'}
================================================================================`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateDossierText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    const wasOnEdit = activeTab === 'edit';
    if (wasOnEdit) setActiveTab('preview');

    setTimeout(() => {
      window.print();
      if (wasOnEdit) setActiveTab('edit');
    }, 100);
  };

  const handleDownloadTxt = () => {
    const element = document.createElement('a');
    const file = new Blob([generateDossierText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    element.href = url;
    element.download = `Cybercrime_Complaint_Dossier_${publicRef}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(url);
  };

  const handleClearPersonalInfo = () => {
    setComplainantPhone('');
    setComplainantCity('');
    setComplainantState('');
    setPoliceStation('');
    setBankName('');
    setAccountLast4('');
    setTransactionUtr('');
    setSuspectUpi('');
    setSuspectHandles('');
    localStorage.removeItem(storageKey);
  };

  const missingKeyInfo = !complainantPhone || !transactionUtr || !suspectUpi;

  return (
    <div className="dossier-modal-backdrop" onClick={onClose}>
      <div className="dossier-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Modal Topbar */}
        <div className="dossier-modal-header no-print">
          <div className="dossier-header-title">
            <span className="badge-police">
              <Icon name="shield" size={14} /> Official Police & Bank Complaint Dossier
            </span>
            <h2>Cyber Crime Incident Dossier & FIR Summary</h2>
            <p>Formatted for National Cyber Crime Portal (1930 / cybercrime.gov.in) & Bank Nodal Grievance Officer</p>
          </div>

          <div className="dossier-header-actions">
            <div className="dossier-tabs">
              <button
                type="button"
                className={`dossier-tab ${activeTab === 'preview' ? 'active' : ''}`}
                onClick={() => setActiveTab('preview')}
              >
                <Icon name="file" size={15} /> Document Preview
              </button>
              <button
                type="button"
                className={`dossier-tab ${activeTab === 'edit' ? 'active' : ''}`}
                onClick={() => setActiveTab('edit')}
              >
                <Icon name="user" size={15} /> Add Personal & Bank Info
              </button>
            </div>

            <button type="button" className="close-btn" onClick={onClose} aria-label="Close dialog">
              <Icon name="x" size={18} />
            </button>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="dossier-toolbar no-print">
          <div className="toolbar-info">
            <Icon name="lock" size={15} />
            <span>
              <strong>Local Privacy Guard:</strong> Details entered here stay in your browser and are never saved to the public database.
            </span>
          </div>

          <div className="toolbar-buttons">
            <Button variant="secondary" onClick={handleCopy} icon="copy">
              {copied ? 'Copied to Clipboard!' : 'Copy Portal Text'}
            </Button>
            <Button variant="secondary" onClick={handleDownloadTxt} icon="download">
              Download .TXT
            </Button>
            <Button variant="primary" onClick={handlePrint} icon="printer">
              Print / Save as PDF
            </Button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="dossier-modal-body">
          {/* Edit Form Tab */}
          {activeTab === 'edit' && (
            <div className="dossier-edit-form no-print">
              <div className="edit-banner">
                <Icon name="info" size={18} />
                <p>
                  Fill in your personal identification, banking references, and suspect details below. These are
                  rendered directly onto the printable formal complaint sheet so you can submit them to the cyber police or your bank.
                </p>
              </div>

              <div className="form-section-title">
                <h4>1. Complainant Personal Particulars</h4>
                <small>Required by Police Station and 1930 portal</small>
              </div>
              <div className="form-grid-3">
                <div className="field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={complainantName}
                    onChange={(e) => setComplainantName(e.target.value)}
                    placeholder="e.g. Arjun Kumar"
                  />
                </div>
                <div className="field">
                  <label>Mobile Number (for OTP & 1930 updates)</label>
                  <input
                    type="text"
                    value={complainantPhone}
                    onChange={(e) => setComplainantPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={complainantEmail}
                    onChange={(e) => setComplainantEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="field">
                  <label>City</label>
                  <input
                    type="text"
                    value={complainantCity}
                    onChange={(e) => setComplainantCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                  />
                </div>
                <div className="field">
                  <label>State</label>
                  <input
                    type="text"
                    value={complainantState}
                    onChange={(e) => setComplainantState(e.target.value)}
                    placeholder="e.g. Karnataka"
                  />
                </div>
                <div className="field">
                  <label>Nearest Cyber Police Station</label>
                  <input
                    type="text"
                    value={policeStation}
                    onChange={(e) => setPoliceStation(e.target.value)}
                    placeholder="e.g. Cyber Crime Police Station, North"
                  />
                </div>
              </div>

              <div className="form-section-title" style={{ marginTop: '20px' }}>
                <h4>2. Disputed Bank & Transaction Details</h4>
                <small>Critical for issuing an immediate Lien/Freeze on the suspect's bank account</small>
              </div>
              <div className="form-grid-3">
                <div className="field">
                  <label>Your Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g. State Bank of India"
                  />
                </div>
                <div className="field">
                  <label>Your Account Last 4 Digits</label>
                  <input
                    type="text"
                    value={accountLast4}
                    onChange={(e) => setAccountLast4(e.target.value)}
                    placeholder="e.g. 4812"
                  />
                </div>
                <div className="field">
                  <label>Transaction UTR / Reference ID</label>
                  <input
                    type="text"
                    value={transactionUtr}
                    onChange={(e) => setTransactionUtr(e.target.value)}
                    placeholder="e.g. UPI/428190348123/CR"
                  />
                </div>
              </div>

              <div className="form-section-title" style={{ marginTop: '20px' }}>
                <h4>3. Suspect Identifiers</h4>
                <small>Phone numbers, WhatsApp handles, UPI VPAs, and websites</small>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label>Suspect UPI ID / Beneficiary Account</label>
                  <input
                    type="text"
                    value={suspectUpi}
                    onChange={(e) => setSuspectUpi(e.target.value)}
                    placeholder="e.g. fasttrade@oksbi or Mule Bank A/C"
                  />
                </div>
                <div className="field">
                  <label>Suspect Phone Numbers & Telegram/Social Handles</label>
                  <input
                    type="text"
                    value={suspectHandles}
                    onChange={(e) => setSuspectHandles(e.target.value)}
                    placeholder="e.g. +91-XXXXX / @VIP_Trading_Admin"
                  />
                </div>
              </div>

              <div className="edit-form-footer" style={{ justifyContent: 'space-between' }}>
                <Button variant="secondary" onClick={handleClearPersonalInfo}>
                  Clear saved fields
                </Button>
                <Button variant="primary" onClick={() => setActiveTab('preview')}>
                  Done — Preview Complaint Dossier <Icon name="arrow" size={14} />
                </Button>
              </div>
            </div>
          )}

          {/* Tip banner if key bank/suspect fields aren't filled yet */}
          {activeTab === 'preview' && missingKeyInfo && (
            <div className="edit-banner no-print" style={{ marginBottom: 16 }}>
              <Icon name="info" size={18} />
              <div style={{ flex: 1 }}>
                <strong>Optional Tip:</strong> Add your phone number, transaction UTR, and suspect UPI/account in{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  style={{ background: 'none', border: 0, color: '#1769e0', fontWeight: 700, padding: 0, textDecoration: 'underline', cursor: 'pointer' }}
                >
                  Add Personal & Bank Info
                </button>{' '}
                before saving as PDF so police and bank officers can act immediately.
              </div>
            </div>
          )}

          {/* Printable Formal Document View */}
          <div className={`printable-dossier ${activeTab === 'edit' ? 'hide-on-screen' : ''}`}>
            {/* Formal Letterhead */}
            <div className="dossier-letterhead">
              <div className="letterhead-crest">
                <Icon name="shield" size={40} />
              </div>
              <div className="letterhead-text">
                <h3>CYBER CRIME INCIDENT REPORT & FORMAL COMPLAINT DOSSIER</h3>
                <h4>PREPARED FOR: NATIONAL CYBER CRIME REPORTING PORTAL (1930 / cybercrime.gov.in)</h4>
                <h5>& NODAL GRIEVANCE OFFICER OF CONCERNED COMMERCIAL BANK(S)</h5>
                <span className="letterhead-meta">
                  Tracking Reference: <strong>{publicRef}</strong> · Generated: {new Date().toLocaleDateString('en-IN')} {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST
                </span>
              </div>
            </div>

            <div className="dossier-notice-box">
              <strong>STATUTORY CAUTION & ACTION DIRECTIVE:</strong> This document contains verified digital evidence,
              transaction references, and modus operandi classification for lodging an FIR under {legalProfile.bannerSections}.
              {hasFinancialLoss
                ? ' An immediate lien/debit-freeze on the beneficiary accounts is requested in accordance with Section 102 CrPC / Section 107 BNSS.'
                : ' Preservation of digital logs and suspect account records is requested in accordance with Section 91 CrPC / Section 94 BNSS.'}
            </div>

            {/* Section 1: Complainant Details */}
            <div className="dossier-section">
              <div className="dossier-section-header">
                <span>SECTION 1</span>
                <h4>COMPLAINANT IDENTIFICATION</h4>
              </div>
              <table className="dossier-table">
                <tbody>
                  <tr>
                    <td className="field-name">Full Legal Name</td>
                    <td className="field-val"><strong>{complainantName || '[Not Specified]'}</strong></td>
                    <td className="field-name">Mobile (OTP Linked)</td>
                    <td className="field-val">{complainantPhone || '[Not Specified]'}</td>
                  </tr>
                  <tr>
                    <td className="field-name">Email Address</td>
                    <td className="field-val">{complainantEmail || '[Not Specified]'}</td>
                    <td className="field-name">Residence / City</td>
                    <td className="field-val">{[complainantCity, complainantState].filter(Boolean).join(', ') || '[Not Specified]'}</td>
                  </tr>
                  <tr>
                    <td className="field-name">Jurisdictional Police Station</td>
                    <td className="field-val" colSpan="3">{policeStation || '[Not Specified]'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 2: Incident Classification */}
            <div className="dossier-section">
              <div className="dossier-section-header">
                <span>SECTION 2</span>
                <h4>INCIDENT CLASSIFICATION & ORIGIN</h4>
              </div>
              <table className="dossier-table">
                <tbody>
                  <tr>
                    <td className="field-name">Primary Fraud Category</td>
                    <td className="field-val"><strong style={{ color: '#0b5394' }}>{category}</strong></td>
                    <td className="field-name">Origin / Platform</td>
                    <td className="field-val"><strong>{platform}</strong></td>
                  </tr>
                  <tr>
                    <td className="field-name">Incident Title / Brief</td>
                    <td className="field-val" colSpan="3">{title}</td>
                  </tr>
                  <tr>
                    <td className="field-name">Approximate Incident Date</td>
                    <td className="field-val">{transactionDate || '[Not Specified]'}</td>
                    <td className="field-name">FraudLens Reference</td>
                    <td className="field-val">{publicRef}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 3: Financial Dispute & Beneficiary Account */}
            <div className="dossier-section">
              <div className="dossier-section-header">
                <span>SECTION 3</span>
                <h4>DISPUTED TRANSACTION TRAIL & SUSPECT BENEFICIARY ACCOUNT (FOR LIEN MARKING)</h4>
              </div>
              <table className="dossier-table">
                <tbody>
                  <tr>
                    <td className="field-name">Total Disputed Amount</td>
                    <td className="field-val" style={{ background: '#fff2f2' }}>
                      <strong style={{ color: '#c00000', fontSize: '15px' }}>{lossAmount}</strong>
                    </td>
                    <td className="field-name">Complainant Bank / A/C</td>
                    <td className="field-val">{bankName ? `${bankName}${accountLast4 ? ` (Ending ...${accountLast4})` : ''}` : '[Not Specified]'}</td>
                  </tr>
                  <tr>
                    <td className="field-name">Transaction UTR / Ref No.</td>
                    <td className="field-val"><code>{transactionUtr || '[Not Specified]'}</code></td>
                    <td className="field-name">Suspect Beneficiary UPI / A/C</td>
                    <td className="field-val" style={{ background: '#fdf2e9' }}>
                      <strong style={{ color: '#b45f06' }}>{suspectUpi || '[Not Specified]'}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td className="field-name">Suspect Phone / Contact Handles</td>
                    <td className="field-val" colSpan="3"><code>{suspectHandles || '[Not Specified]'}</code></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 4: Modus Operandi & Chronological Sequence */}
            <div className="dossier-section">
              <div className="dossier-section-header">
                <span>SECTION 4</span>
                <h4>CHRONOLOGICAL MODUS OPERANDI & SEQUENCE OF EVENTS</h4>
              </div>
              <div className="dossier-narrative-box">
                {incident.start_description && (
                  <>
                    <p><strong>1. Initial Approach & Inducement:</strong></p>
                    <p>{incident.start_description}</p>
                  </>
                )}

                {incident.progression_description && (
                  <>
                    <p style={{ marginTop: '8px' }}><strong>2. Progression & Deception:</strong></p>
                    <p>{incident.progression_description}</p>
                  </>
                )}

                {incident.conclusion_description && (
                  <>
                    <p style={{ marginTop: '8px' }}><strong>3. Conclusion & Loss Realization:</strong></p>
                    <p>{incident.conclusion_description}</p>
                  </>
                )}

                <p style={{ marginTop: '8px' }}><strong>Complete Statement Narrative:</strong></p>
                <p style={{ fontStyle: 'italic', background: '#f8f9fa', padding: '8px 12px', borderLeft: '3px solid #1769e0' }}>
                  "{narrative}"
                </p>

                <p style={{ marginTop: '8px' }}><strong>Mitigation & Actions Already Taken:</strong></p>
                <p>{actions}</p>
              </div>
            </div>

            {/* Section 5: Pattern Intelligence Correlation */}
            <div className="dossier-section">
              <div className="dossier-section-header">
                <span>SECTION 5</span>
                <h4>FRAUDLENS PATTERN INTELLIGENCE CORRELATION</h4>
              </div>
              <div className="dossier-intelligence-box">
                <div>
                  <strong>Reported Classification:</strong> <strong>{category}</strong> via <strong>{platform}</strong>
                  {incident.highest_similarity ? ` · Highest Pattern Match: ${incident.highest_similarity}%` : ''}
                </div>
                {incident.matching_attributes?.length > 0 ? (
                  <div>
                    <strong>Matched Modus Operandi Indicators:</strong>
                    <ul>
                      {incident.matching_attributes.map((attr) => (
                        <li key={attr}>{attr}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div>
                    <strong>Digital Fraud Indicators:</strong>
                    <ul>
                      <li>Reported through {platform} under {category} pattern taxonomy.</li>
                      <li>Beneficiary account / payment conduit tracing requested via 1930 CFCFRMS network.</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Section 6: Statutory Provisions */}
            <div className="dossier-section">
              <div className="dossier-section-header">
                <span>SECTION 6</span>
                <h4>RELEVANT STATUTORY PROVISIONS ({category.toUpperCase()})</h4>
              </div>
              <ul className="legal-provisions">
                {legalProfile.provisions.map((prov) => (
                  <li key={prov.title}>
                    <strong>{prov.title}:</strong> {prov.detail}
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 7: Formal Prayer for Action */}
            <div className="dossier-section">
              <div className="dossier-section-header">
                <span>SECTION 7</span>
                <h4>PRAYER TO POLICE AUTHORITIES{hasFinancialLoss ? ' & BANK NODAL GRIEVANCE OFFICER' : ''}</h4>
              </div>
              <ol className="prayer-list">
                {legalProfile.prayers.map((prayer) => (
                  <li key={prayer.label}>
                    <strong>{prayer.label}:</strong> {prayer.text}
                  </li>
                ))}
              </ol>
            </div>

            {/* Section 8: Verification & Signature */}
            <div className="dossier-signature-block">
              <p>
                <strong>VERIFICATION & DECLARATION:</strong> I, <u>{complainantName || '_________________________'}</u>, hereby solemnly affirm and declare that the contents
                stated in this complaint dossier are true, correct, and complete to the best of my personal knowledge, belief, and banking records.
                No material fact has been concealed.
              </p>

              <div className="signature-row">
                <div className="sig-col">
                  <span>Date: <strong>{new Date().toLocaleDateString('en-IN')}</strong></span>
                  <span>Place: <strong>{complainantCity || '________________'}</strong></span>
                </div>
                <div className="sig-col sig-line">
                  <div className="sig-placeholder"></div>
                  <span>Signature of the Complainant</span>
                </div>
              </div>
            </div>

            {/* Footer watermark */}
            <div className="dossier-footer-note">
              <span>FraudLens Incident Intelligence System · Generated Document Reference: {publicRef} · Not an official police summons</span>
              <span>Submit to: https://cybercrime.gov.in · National Helpline: 1930</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

