import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import './AuthPages.css';

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const { dispatch } = useReadingList();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function mergeGuestReadingList(token) {
    try {
      const raw = localStorage.getItem('readingList');
      if (!raw) return;
      const guestList = JSON.parse(raw);
      if (!Array.isArray(guestList) || guestList.length === 0) return;

      const res = await fetch(`${API_URL}/reading-list/merge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookIds: guestList.map((book) => book.id),
        }),
      });

      if (res.ok) {
        dispatch({ type: 'CLEAR_LIST' });
        localStorage.removeItem('readingList');
      }
    } catch {
      // Keep local list if merge fails
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Invalid email or password');
      }

      if (!data.access_token) {
        throw new Error('Authentication token missing from response');
      }

      localStorage.setItem('token', data.access_token);
      await mergeGuestReadingList(data.access_token);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Sign In</h1>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <label className="auth-field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <button type="submit" className="auth-submit" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="auth-footer">
          Need an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </main>
  );
}
