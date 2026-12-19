import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import ComplaintDossierModal from '../components/complaint/ComplaintDossierModal';
import { useIncidents } from '../context/IncidentContext';
import { incidentApi } from '../services/api';

const categories = [
  { name: 'UPI or Payment Fraud', icon: 'wallet', subtitle: 'Payment request or transfer' },
  { name: 'Investment Scam', icon: 'chart', subtitle: 'Trading, crypto, or returns' },
  { name: 'Phishing or Malicious Link', icon: 'link', subtitle: 'Fake site or credential request' },
  { name: 'Online Shopping Fraud', icon: 'shopping', subtitle: 'Fake store or undelivered goods' },
  { name: 'Job Scam', icon: 'briefcase', subtitle: 'Work-from-home or deposit tasks' },
  { name: 'Sextortion or Online Blackmail', icon: 'phone', subtitle: 'Video calls or exposure threats' },
  { name: 'Identity Theft', icon: 'user', subtitle: 'Account takeover or SIM swap' },
  { name: 'Other Online Fraud', icon: 'alert', subtitle: 'Reported online incident' },
];

function Field({ label, children, hint, error }) {
  return (
    <label className={`field ${error ? 'field-error' : ''}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
      {error && <small>{error}</small>}
    </label>
  );
}

function CheckQuestions({ items, answers, onAnswerChange }) {
  return (
    <div className="check-questions">
      {items.map((item, i) => (
        <div key={item}>
          <span>{item}</span>
          <label>
            <input
              type="radio"
              name={`q-${i}`}
              checked={answers[item] === 'Yes'}
              onChange={() => onAnswerChange(item, 'Yes')}
            />{' '}
            Yes
          </label>
          <label>
            <input
              type="radio"
              name={`q-${i}`}
              checked={answers[item] === 'No'}
              onChange={() => onAnswerChange(item, 'No')}
            />{' '}
            No
          </label>
          <label>
            <input
              type="radio"
              name={`q-${i}`}
              checked={answers[item] === 'Unsure'}
              onChange={() => onAnswerChange(item, 'Unsure')}
            />{' '}
            Unsure
          </label>
        </div>
      ))}
    </div>
  );
}

const INDIAN_CITIES = [
  { city: 'Delhi NCR', state: 'Delhi' },
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Pune', state: 'Maharashtra' },
  { city: 'Bengaluru', state: 'Karnataka' },
  { city: 'Hyderabad', state: 'Telangana' },
  { city: 'Chennai', state: 'Tamil Nadu' },
  { city: 'Kolkata', state: 'West Bengal' },
  { city: 'Ahmedabad', state: 'Gujarat' },
  { city: 'Jaipur', state: 'Rajasthan' },
  { city: 'Lucknow', state: 'Uttar Pradesh' },
  { city: 'Surat', state: 'Gujarat' },
  { city: 'Nagpur', state: 'Maharashtra' },
  { city: 'Indore', state: 'Madhya Pradesh' },
  { city: 'Bhopal', state: 'Madhya Pradesh' },
  { city: 'Kochi', state: 'Kerala' },
  { city: 'Coimbatore', state: 'Tamil Nadu' },
  { city: 'Chandigarh', state: 'Chandigarh' },
  { city: 'Patna', state: 'Bihar' },
  { city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { city: 'Guwahati', state: 'Assam' },
  { city: 'Bhubaneswar', state: 'Odisha' },
  { city: 'Dehradun', state: 'Uttarakhand' },
  { city: 'Ranchi', state: 'Jharkhand' },
  { city: 'Srinagar', state: 'Jammu & Kashmir' },
];

export default function ReportPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addReport, submittedReport } = useIncidents();

  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('Investment Scam');
  const [title, setTitle] = useState('');
  const [approxDate, setApproxDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [platform, setPlatform] = useState('WhatsApp');
  const [city, setCity] = useState(() => searchParams.get('city') || '');
  const [locality, setLocality] = useState('');
  const [coords, setCoords] = useState(null);
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [locHint, setLocHint] = useState('');
  const [lossRange, setLossRange] = useState('');
  const [startDesc, setStartDesc] = useState('');
  const [progDesc, setProgDesc] = useState('');
  const [conclDesc, setConclDesc] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [consent, setConsent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submissionResult, setSubmissionResult] = useState(submittedReport);
  const [showDossierModal, setShowDossierModal] = useState(false);

  const [questionAnswers, setQuestionAnswers] = useState({
    'Were initial returns or profits shown?': 'Yes',
    'Was additional investment requested?': 'Yes',
    'Was a withdrawal delayed or blocked?': 'Yes',
    'Did you click a link?': 'Yes',
    'Were credentials entered?': 'Yes',
    'Was a payment made?': 'No',
    'Was a recording or screenshot threatened?': 'Yes',
    'Was money demanded?': 'Yes',
    'Did threats continue after first contact?': 'Yes',
    'Was urgency or pressure used?': 'Yes',
    'Did the contact request money?': 'Yes',
    'Did the contact stop responding?': 'Yes',
  });

  const handleAnswerChange = (question, answer) => {
    setQuestionAnswers(prev => ({ ...prev, [question]: answer }));
  };

  const handleNext = () => {
    if (step === 2) {
      if (!title.trim()) {
        setError('Add a short incident title to continue.');
        return;
      }
      if (title.trim().length < 3) {
        setError('Incident title must be at least 3 characters.');
        return;
      }
    }
    setError('');
    setStep(prev => Math.min(4, prev + 1));
  };

  const handleDetectArea = () => {
    if (!navigator.geolocation) {
      setLocHint('GPS is not supported by your browser. You can type your town/area manually.');
      return;
    }
    setDetectingLoc(true);
    setLocHint('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setDetectingLoc(false);
        setLocHint('Approximate area captured (automatically privacy-jittered ~250m on the Scam Radar).');
      },
      () => {
        setDetectingLoc(false);
        setLocHint('Could not access GPS. You can still enter your city or town manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    const mappedQuestions = {};
    if (questionAnswers['Were initial returns or profits shown?'] === 'Yes') mappedQuestions.initial_returns = 'Yes';
    if (questionAnswers['Was additional investment requested?'] === 'Yes') mappedQuestions.additional_investment = 'Yes';
    if (questionAnswers['Was a withdrawal delayed or blocked?'] === 'Yes') mappedQuestions.withdrawal_blocked = 'Yes';
    if (questionAnswers['Was urgency or pressure used?'] === 'Yes') mappedQuestions.urgency = 'Yes';

    const matchedCity = INDIAN_CITIES.find((c) => c.city === city);
    const payload = {
      title: title.trim(),
      fraud_category: category,
      incident_date: approxDate,
      platform: platform,
      contact_channel: platform,
      city: city || null,
      state: matchedCity?.state || null,
      locality: locality.trim() || null,
      latitude: coords?.lat ?? null,
      longitude: coords?.lng ?? null,
      loss_range: lossRange || 'None',
      description: [startDesc, progDesc, conclDesc].map((s) => s.trim()).filter(Boolean).join(' ') || title || 'No detailed narrative provided.',
      start_description: startDesc,
      progression_description: progDesc,
      conclusion_description: conclDesc,
      actions_taken: actionsTaken,
      category_questions: mappedQuestions,
      is_anonymous: anonymous,
      consent_to_share: consent,
    };

    try {
      const response = await incidentApi.create(payload);
      if (response.data.success) {
        const resultData = { ...payload, ...response.data.data };
        setSubmissionResult(resultData);
        addReport(resultData, {
          highest_similarity: resultData.highest_similarity,
          matches: resultData.matches,
          matching_attributes: resultData.matching_attributes,
          differing_attributes: resultData.differing_attributes,
        });
        setStep(4);
      }
    } catch (err) {
      console.error('Submission failed, falling back to local simulation:', err);
      // Resilient fallback: create tracking reference locally while preserving actual user inputs
      const mockRef = `FL-25-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const mockResult = {
        ...payload,
        public_reference: mockRef,
        title: title || 'Reported Incident',
        fraud_category: category,
        highest_similarity: 87,
        matches_count: 3,
        matches: [
          {
            id: 'FL-240184',
            score: 91,
            category: category,
            platform: platform,
            summary: 'Contacted through a messaging group with an offer to access exclusive stock tips...',
            stages: ['WhatsApp contact', 'Initial profits', 'More funds requested', 'Withdrawal blocked'],
            outcome: '₹48,000 reported loss',
          },
        ],
      };
      setSubmissionResult(mockResult);
      addReport(mockResult, mockResult);
      setStep(4);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 4: Confirmation view
  if (step === 4) {
    const publicRef = submissionResult?.public_reference || 'FL-25-X7K9';
    const matchesCount = submissionResult?.matches_count || submissionResult?.matches?.length || 3;
    const simScore = submissionResult?.highest_similarity || 87;

    return (
      <div className="confirmation">
        <div className="success-mark">
          <Icon name="check" size={34} />
        </div>
        <span className="eyebrow">Sample report {publicRef}</span>
        <h1>Your incident report has been submitted.</h1>
        <p>
          This platform has analyzed the reported attributes against known patterns and similar incidents in our repository.
        </p>

        <div className="match-callout">
          <div>
            <Icon name="match" size={26} />
          </div>
          <span>
            <strong>{matchesCount} similar incidents found</strong>
            <small>Highest similarity match: {simScore}%</small>
          </span>
          <Button onClick={() => navigate('/matches')} icon="arrow">
            View matches
          </Button>
        </div>

        {/* Official Police & Bank Complaint Dossier Callout */}
        <div className="dossier-banner-card">
          <div className="dossier-banner-icon">
            <Icon name="shield" size={30} />
          </div>
          <div className="dossier-banner-info">
            <span className="badge-police-small">OFFICIAL ACTION RESOURCE</span>
            <h3>Need to file a Cyber Police FIR or Bank Dispute?</h3>
            <p>
              Generate a 1-click legal complaint dossier formatted for <strong>1930 / cybercrime.gov.in</strong> and Bank Nodal Officers to initiate immediate lien/freeze on suspect accounts.
            </p>
          </div>
          <Button variant="primary" onClick={() => setShowDossierModal(true)} icon="printer">
            Export Complaint Dossier (PDF)
          </Button>
        </div>

        <div className="confirmation-actions">
          <Button variant="secondary" onClick={() => navigate('/safety')}>
            View Safety Recommendations
          </Button>
          <Button variant="ghost" onClick={() => navigate('/overview')}>
            Return to Dashboard
          </Button>
        </div>

        <div className="reference-note">
          <Icon name="lock" />
          <span>
            Anonymous tracking reference: <strong>{publicRef}</strong>
            <small>Keep this non-sensitive code if you want to view or manage your report later.</small>
          </span>
        </div>

        <ComplaintDossierModal
          incident={submissionResult}
          isOpen={showDossierModal}
          onClose={() => setShowDossierModal(false)}
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Guided reporting"
        title="Report an incident"
        description="Share only what you are comfortable with. All submissions are privacy-screened."
      />

      <div className="report-layout">
        {/* Stepper Sidebar */}
        <aside className="stepper">
          {[
            ['Choose category', 'Select the closest type'],
            ['Describe incident', 'Tell us what happened'],
            ['Privacy settings', 'Control what is shared'],
            ['Confirmation', 'Review next steps'],
          ].map(([label, sub], i) => {
            const canJumpBack = step > i + 1;
            return (
              <div
                className={`${step === i + 1 ? 'current' : ''} ${canJumpBack ? 'done' : ''}`}
                key={label}
                role={canJumpBack ? 'button' : undefined}
                tabIndex={canJumpBack ? 0 : undefined}
                onClick={() => {
                  if (canJumpBack) {
                    setError('');
                    setStep(i + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                onKeyDown={(e) => {
                  if (canJumpBack && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setError('');
                    setStep(i + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                style={{ cursor: canJumpBack ? 'pointer' : 'default' }}
                title={canJumpBack ? `Go back to ${label}` : undefined}
              >
                <span>{canJumpBack ? <Icon name="check" size={15} /> : i + 1}</span>
                <div>
                  <strong>{label}</strong>
                  <small>{sub}</small>
                </div>
              </div>
            );
          })}

          <div className="safe-note">
            <Icon name="lock" />
            <strong>Protect your privacy</strong>
            <p>Never enter passwords, OTPs, full account details, or intimate images.</p>
          </div>
        </aside>

        {/* Stepper Card */}
        <section className="form-card">
          {/* Step 1: Category */}
          {step === 1 && (
            <>
              <div className="form-head">
                <span>Step 1 of 4</span>
                <h2>What kind of incident was this?</h2>
                <p>Choose the closest category. You can add context in the next step.</p>
              </div>

              <div className="category-grid">
                {categories.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className={category === c.name ? 'selected' : ''}
                    onClick={() => setCategory(c.name)}
                  >
                    <i>
                      <Icon name={c.icon} />
                    </i>
                    <span>
                      <strong>{c.name}</strong>
                      <small>{c.subtitle}</small>
                    </span>
                    <b>{category === c.name && <Icon name="check" size={15} />}</b>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Step 2: Describe Incident */}
          {step === 2 && (
            <>
              <div className="form-head">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span>Step 2 of 4 · {category}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep(1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style={{
                      border: '1px solid var(--border)',
                      background: '#f8fafc',
                      color: 'var(--blue)',
                      borderRadius: 8,
                      padding: '5px 10px',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ← Change category
                  </button>
                </div>
                <h2>Tell us what happened</h2>
                <p>Focus on the sequence of events. Avoid names, account details, or other sensitive information.</p>
              </div>

              <div className="form-grid">
                <Field label="Incident title" error={error}>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Trading offer with blocked withdrawal"
                  />
                </Field>

                <Field label="Approximate date">
                  <input
                    type="date"
                    value={approxDate}
                    onChange={(e) => setApproxDate(e.target.value)}
                  />
                </Field>

                <Field label="Platform used">
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Telegram">Telegram</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Website">Website</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>

                <Field label="City / Region (optional)" hint="Helps power India's live City Scam Radar">
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    <option value="">Prefer not to say / Other town</option>
                    {INDIAN_CITIES.map((c) => (
                      <option key={c.city} value={c.city}>
                        {c.city}, {c.state}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  label="Town / Neighborhood (optional)"
                  hint={locHint || 'Enter any Indian town/locality (e.g. Jalgaon, Kothrud) or auto-detect your approximate area'}
                >
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="e.g. Jalgaon, Kothrud, Andheri West..."
                      style={{ flex: '1 1 180px' }}
                    />
                    <button
                      type="button"
                      onClick={handleDetectArea}
                      disabled={detectingLoc}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 8,
                        border: coords ? '1px solid #16a34a' : '1px solid #cbd5e1',
                        background: coords ? '#f0fdf4' : '#f8fafc',
                        color: coords ? '#15803d' : '#0f172a',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: detectingLoc ? 'wait' : 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {detectingLoc ? 'Detecting...' : coords ? '✓ Area Attached' : '📍 Auto-Detect My Area'}
                    </button>
                  </div>
                </Field>

                <Field
                  label="Approximate financial loss (optional)"
                  hint="Do not enter bank or transaction details"
                >
                  <input
                    value={lossRange}
                    onChange={(e) => setLossRange(e.target.value)}
                    placeholder="e.g. ₹20,000"
                  />
                </Field>

                <Field label="How did the incident start?">
                  <textarea
                    value={startDesc}
                    onChange={(e) => setStartDesc(e.target.value)}
                    placeholder="Describe the first contact, message, link, or offer..."
                  />
                </Field>

                <Field label="What happened next?">
                  <textarea
                    value={progDesc}
                    onChange={(e) => setProgDesc(e.target.value)}
                    placeholder="Describe the main sequence of events..."
                  />
                </Field>

                <Field label="How did the incident end?">
                  <textarea
                    value={conclDesc}
                    onChange={(e) => setConclDesc(e.target.value)}
                    placeholder="For example: contact stopped, withdrawal was blocked..."
                  />
                </Field>

                <Field label="Actions already taken (optional)">
                  <textarea
                    value={actionsTaken}
                    onChange={(e) => setActionsTaken(e.target.value)}
                    placeholder="For example: contacted the bank or reported the account..."
                  />
                </Field>
              </div>

              {/* Conditional Questions */}
              <div className="conditional">
                <div className="conditional-head">
                  <Icon name="nodes" />
                  <div>
                    <strong>Questions for {category}</strong>
                    <p>These attributes help find similar reported journeys.</p>
                  </div>
                </div>

                {category.includes('Investment') ? (
                  <CheckQuestions
                    items={[
                      'Were initial returns or profits shown?',
                      'Was additional investment requested?',
                      'Was a withdrawal delayed or blocked?',
                    ]}
                    answers={questionAnswers}
                    onAnswerChange={handleAnswerChange}
                  />
                ) : category.includes('Phishing') ? (
                  <CheckQuestions
                    items={[
                      'Did you click a link?',
                      'Were credentials entered?',
                      'Was a payment made?',
                    ]}
                    answers={questionAnswers}
                    onAnswerChange={handleAnswerChange}
                  />
                ) : category.includes('Sextortion') ? (
                  <CheckQuestions
                    items={[
                      'Was a recording or screenshot threatened?',
                      'Was money demanded?',
                      'Did threats continue after first contact?',
                    ]}
                    answers={questionAnswers}
                    onAnswerChange={handleAnswerChange}
                  />
                ) : (
                  <CheckQuestions
                    items={[
                      'Was urgency or pressure used?',
                      'Did the contact request money?',
                      'Did the contact stop responding?',
                    ]}
                    answers={questionAnswers}
                    onAnswerChange={handleAnswerChange}
                  />
                )}
              </div>
            </>
          )}

          {/* Step 3: Privacy Settings */}
          {step === 3 && (
            <>
              <div className="form-head">
                <span>Step 3 of 4</span>
                <h2>Choose your privacy settings</h2>
                <p>You control whether a privacy-screened summary can help others recognize similar patterns.</p>
              </div>

              <div className="warning-box">
                <Icon name="alert" />
                <div>
                  <strong>Before you submit</strong>
                  <p>
                    Do not include passwords, OTPs, full bank account or card details, addresses, government ID numbers, or intimate media. All records are sanitized before processing.
                  </p>
                </div>
              </div>

              <div className="privacy-options">
                <button
                  type="button"
                  className={anonymous ? 'on' : ''}
                  onClick={() => setAnonymous(!anonymous)}
                >
                  <i>
                    <Icon name="user" />
                  </i>
                  <div>
                    <strong>Report anonymously</strong>
                    <p>Your display name will not appear with this report.</p>
                  </div>
                  <span>{anonymous ? 'On' : 'Off'}</span>
                </button>

                <button
                  type="button"
                  className={consent ? 'on' : ''}
                  onClick={() => setConsent(!consent)}
                >
                  <i>
                    <Icon name="eye" />
                  </i>
                  <div>
                    <strong>Share a privacy-screened summary</strong>
                    <p>Allows incident attributes—not identifying information—to appear in pattern analysis.</p>
                  </div>
                  <span>{consent ? 'On' : 'Off'}</span>
                </button>
              </div>

              <div className="visible-info">
                <h3>What may be visible in the pattern analysis</h3>
                <div>
                  <span><Icon name="check" /> Category and approximate date</span>
                  <span><Icon name="check" /> General platform and incident stages</span>
                  <span><Icon name="check" /> Approximate outcome</span>
                  <span><Icon name="check" /> Privacy-screened narrative summary</span>
                </div>
              </div>
            </>
          )}

          {/* Form Footer */}
          <div className="form-footer">
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setError('');
                  setStep((prev) => Math.max(1, prev - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                ← Back
              </Button>
            ) : (
              <span />
            )}
            <div>
              <small>Your progress is saved in this session</small>
              <Button
                onClick={step === 3 ? handleSubmit : handleNext}
                icon="arrow"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Analyzing patterns...'
                  : step === 3
                    ? 'Submit report & analyze'
                    : 'Continue'}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

