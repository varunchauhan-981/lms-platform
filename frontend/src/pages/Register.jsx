import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../services/api';

export default function Register({ onAuthSuccess, showToast }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || 'Registration failed', 'danger');
      onAuthSuccess(data);
      showToast('Account created successfully!', 'success');
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      showToast('Server error during registration', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: '460px' }}>
      <div className="card border-0 shadow-sm p-4 rounded-4">
        <h3 className="fw-bold mb-1">Create Account</h3>
        <p className="text-muted small mb-4">Join LearnHub LMS as a student or admin.</p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Full Name</label>
            <input
              type="text"
              className="form-control"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Email</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Password</label>
            <div className="input-group">
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPwd((p) => !p)}
              >
                <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Role</label>
            <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="student">Student</option>
              <option value="admin">Admin / Instructor</option>
            </select>
          </div>

          <button type="submit" className="btn btn-warning w-100 fw-semibold" disabled={submitting}>
            {submitting ? 'Creating...' : 'Register'}
          </button>
        </form>

        <p className="text-center small mb-0 mt-3">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
