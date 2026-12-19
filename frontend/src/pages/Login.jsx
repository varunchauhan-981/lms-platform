import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../services/api';

export default function Login({ onAuthSuccess, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || 'Login failed', 'danger');
      onAuthSuccess(data);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      showToast('Server error while logging in', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: '460px' }}>
      <div className="card border-0 shadow-sm p-4 rounded-4">
        <h3 className="fw-bold mb-1">Sign In</h3>
        <p className="text-muted small mb-4">Access your LMS courses and progress dashboard.</p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Email</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@lms.com"
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Password</label>
            <div className="input-group">
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPwd((p) => !p)}
                aria-label="Toggle password visibility"
              >
                <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 fw-semibold" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="alert alert-light border small mt-4 mb-2">
          <div><strong>Demo Student:</strong> student@lms.com / student123</div>
          <div><strong>Demo Admin:</strong> admin@lms.com / admin123</div>
        </div>

        <p className="text-center small mb-0 mt-2">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
