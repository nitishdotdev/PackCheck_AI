import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { errorMessage, apiLogin } from '../lib/api';

export function LoginScreen() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('inspector@packcheck.local');
  const [password, setPassword] = useState('PackCheckInspector!dev');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiLogin(email, password);
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(errorMessage(err, 'Login failed. Check backend connection.'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (role: 'inspector' | 'reviewer' | 'admin') => {
    if (role === 'inspector') {
      setEmail('inspector@packcheck.local');
      setPassword('PackCheckInspector!dev');
    } else if (role === 'reviewer') {
      setEmail('reviewer@packcheck.local');
      setPassword('PackCheckReviewer!dev');
    } else {
      setEmail('admin@packcheck.local');
      setPassword('PackCheckAdmin!dev');
    }
  };

  return (
    <div className="login-main">
      <section className="card login-card reveal" aria-labelledby="login-title">
        <header className="login-head">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
              <path d="M8.5 12l2.5 2.5 4.5-5" />
            </svg>
          </div>
          <h1 id="login-title" className="page-title">
            PackCheck AI
          </h1>
          <p className="login-subtitle">Packaged commodities inspection for Legal Metrology officers.</p>
          <span className="badge badge-review">SIH 2026 · PS26034</span>
        </header>

        {error && (
          <div role="alert" className="error-box">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Officer email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={{ marginTop: 'var(--space-5)', borderTop: '1px solid var(--color-line)', paddingTop: 'var(--space-4)' }}>
          <p className="form-hint" style={{ textAlign: 'center', marginBottom: 'var(--space-2)' }}>
            Demo preset accounts (fills the form; you still press Sign in)
          </p>
          <div className="preset-grid">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickLogin('inspector')}>
              Inspector
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickLogin('reviewer')}>
              Reviewer
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickLogin('admin')}>
              Admin
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
