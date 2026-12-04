import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Brand from '../components/common/Brand';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) return setError('Please enter your email address.');

    setLoading(true);
    const { error: authError } = await resetPassword(email.trim());
    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <Brand dark />
          <h1>Reset your password</h1>
          <p>We'll send you a secure link to set a new password for your FraudLens account.</p>
          <div className="auth-left-footer">
            <span>National Cyber Crime Helpline: <strong>1930</strong></span>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          {sent ? (
            <div className="auth-success-card">
              <div className="success-mark">
                <Icon name="check" size={34} />
              </div>
              <h2>Reset link sent</h2>
              <p>
                We've sent a password reset link to <strong>{email}</strong>.
                Check your inbox and follow the instructions.
              </p>
              <p className="auth-hint">
                Didn't receive it? Check your spam folder or wait a moment.
              </p>
              <div style={{ display: 'flex', gap: '10px', flexDirection: 'column', marginTop: '8px' }}>
                <Button onClick={() => { setSent(false); setEmail(''); }}>
                  Try another email
                </Button>
                <Link to="/login" className="auth-link" style={{ textAlign: 'center' }}>
                  Back to sign in
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="auth-form-header">
                <h2>Forgot your password?</h2>
                <p>
                  Enter your email address and we'll send you a link to reset your password.
                </p>
              </div>

              {error && (
                <div className="auth-error">
                  <Icon name="alert" size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <label className="auth-field">
                  <span>Email address</span>
                  <div className="auth-input-wrap">
                    <Icon name="user" size={16} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                      autoFocus
                    />
                  </div>
                </label>

                <Button type="submit" disabled={loading}>
                  {loading ? 'Sending...' : 'Send reset link'}
                </Button>
              </form>

              <p className="auth-footer-text" style={{ marginTop: '20px' }}>
                <Link to="/login" className="auth-link">← Back to sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
