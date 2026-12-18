import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from '../components/common/Brand';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { updatePassword } = useAuth();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    if (password !== confirm) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    const { error: authError } = await updatePassword(password);
    setLoading(false);

    if (authError) {
      setError(authError.message || 'Could not update password. Your reset link may have expired.');
    } else {
      setDone(true);
      setTimeout(() => navigate('/overview', { replace: true }), 1800);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <Brand dark />
          <h1>Set a new password</h1>
          <p>Choose a strong password for your FraudLens account.</p>
          <div className="auth-left-footer">
            <span>National Cyber Crime Helpline: <strong>1930</strong></span>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          {done ? (
            <div className="auth-success-card">
              <div className="success-mark">
                <Icon name="check" size={34} />
              </div>
              <h2>Password updated</h2>
              <p>Your password has been reset successfully. Redirecting you to FraudLens…</p>
              <Link to="/overview" className="auth-link" style={{ textAlign: 'center', marginTop: 8 }}>
                Go to Overview
              </Link>
            </div>
          ) : (
            <>
              <div className="auth-form-header">
                <h2>Create a new password</h2>
                <p>Enter and confirm your new password below.</p>
              </div>

              {error && (
                <div className="auth-error">
                  <Icon name="alert" size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <label className="auth-field">
                  <span>New password</span>
                  <div className="auth-input-wrap">
                    <Icon name="lock" size={16} />
                    <input
                      type="password"
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </label>

                <label className="auth-field">
                  <span>Confirm new password</span>
                  <div className="auth-input-wrap">
                    <Icon name="lock" size={16} />
                    <input
                      type="password"
                      placeholder="Re-enter your new password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      required
                    />
                  </div>
                </label>

                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Updating password…' : 'Update password'}
                </Button>
              </form>

              <p className="auth-footer-text">
                <Link to="/login" className="auth-link">Back to sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
