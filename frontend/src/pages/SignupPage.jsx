import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from '../components/common/Brand';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const passwordStrength = (() => {
    if (!password) return { level: 0, label: '', color: '' };
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { level: 1, label: 'Weak', color: '#cf4655' };
    if (score <= 2) return { level: 2, label: 'Fair', color: '#e29a26' };
    if (score <= 3) return { level: 3, label: 'Good', color: '#1769e0' };
    return { level: 4, label: 'Strong', color: '#178766' };
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) return setError('Please enter your full name.');
    if (!email.trim()) return setError('Please enter your email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (!acceptedTerms) return setError('Please accept the Terms of Service and Privacy Policy to continue.');

    setLoading(true);
    const { data, error: authError } = await signUp(email.trim(), password, fullName.trim());
    setLoading(false);

    if (authError) {
      if (authError.message.includes('already registered')) {
        setError('This email is already registered. Try signing in instead.');
      } else {
        setError(authError.message);
      }
    } else if (data?.session) {
      // Email confirmation is disabled in Supabase — user is already signed in
      navigate('/overview', { replace: true });
    } else {
      // Email confirmation is enabled — Supabase sent a verification email
      setSuccess(true);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    if (!acceptedTerms) {
      return setError('Please accept the Terms of Service and Privacy Policy before continuing with Google.');
    }
    const { error: authError } = await signInWithGoogle();
    if (authError) setError(authError.message);
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-left">
          <div className="auth-left-content">
            <Brand dark />
            <h1>Account created</h1>
            <p>You're one step away from accessing FraudLens pattern intelligence.</p>
            <div className="auth-left-footer">
              <span>National Cyber Crime Helpline: <strong>1930</strong></span>
            </div>
          </div>
        </div>
        <div className="auth-right">
          <div className="auth-form-container">
            <div className="auth-success-card">
              <div className="success-mark">
                <Icon name="check" size={34} />
              </div>
              <h2>Check your email</h2>
              <p>
                We've sent a verification link to <strong>{email}</strong>.
                Click the link in the email to activate your account.
              </p>
              <p className="auth-hint">
                Didn't receive it? Check your spam folder or wait a moment and try again.
              </p>
              <Button onClick={() => navigate('/login')}>
                Go to sign in
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <Brand dark />
          <h1>Create your account</h1>
          <p>Join FraudLens to report incidents, discover matching patterns, and access safety intelligence.</p>

          <div className="auth-features">
            <div className="auth-feature">
              <Icon name="plus" size={20} />
              <span>Submit & track incident reports</span>
            </div>
            <div className="auth-feature">
              <Icon name="match" size={20} />
              <span>Find similar fraud experiences</span>
            </div>
            <div className="auth-feature">
              <Icon name="life" size={20} />
              <span>Personalised safety recommendations</span>
            </div>
          </div>

          <div className="auth-left-footer">
            <span>National Cyber Crime Helpline: <strong>1930</strong></span>
            <span>cybercrime.gov.in</span>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2>Get started with FraudLens</h2>
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Sign in</Link>
            </p>
          </div>

          {error && (
            <div className="auth-error">
              <Icon name="alert" size={16} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            className="auth-social-btn"
            onClick={handleGoogleSignIn}
            disabled={!acceptedTerms}
            style={{ opacity: acceptedTerms ? 1 : 0.55, cursor: acceptedTerms ? 'pointer' : 'not-allowed' }}
            title={!acceptedTerms ? 'Accept Terms & Privacy Policy below first' : undefined}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
              <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <div className="auth-divider">
            <span>or sign up with email</span>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label className="auth-field">
              <span>Full name</span>
              <div className="auth-input-wrap">
                <Icon name="user" size={16} />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Arjun Kumar"
                  autoComplete="name"
                  autoFocus
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Email address</span>
              <div className="auth-input-wrap">
                <Icon name="info" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <Icon name="lock" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name="eye" size={16} />
                </button>
              </div>
              {password && (
                <div className="password-strength">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="strength-bar"
                        style={{
                          background: n <= passwordStrength.level ? passwordStrength.color : '#dde3ec',
                        }}
                      />
                    ))}
                  </div>
                  <small style={{ color: passwordStrength.color }}>{passwordStrength.label}</small>
                </div>
              )}
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid var(--border)',
                fontSize: 12,
                lineHeight: 1.5,
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (e.target.checked) setError('');
                }}
                style={{ marginTop: 3, width: 16, height: 16, flexShrink: 0, cursor: 'pointer' }}
              />
              <span>
                I agree to FraudLens’s{' '}
                <a href="/legal?tab=terms" target="_blank" rel="noopener noreferrer" className="auth-link">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="/legal?tab=privacy" target="_blank" rel="noopener noreferrer" className="auth-link">
                  Privacy Policy
                </a>
                , and understand that user-submitted reports are unverified.
              </span>
            </label>

            <Button
              type="submit"
              disabled={loading || !acceptedTerms}
              style={{ opacity: acceptedTerms ? 1 : 0.6 }}
            >
              {loading ? 'Creating account...' : !acceptedTerms ? '🔒 Accept terms to create account' : 'Create account'}
            </Button>
          </form>

          <p className="auth-footer-text">
            By creating an account you agree to FraudLens's{' '}
            <Link to="/legal?tab=terms">Terms of Service</Link>. Your data is handled per our{' '}
            <Link to="/legal?tab=privacy">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
