import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './SpaceBookingPage.css';

const API_URL = import.meta.env.VITE_API_URL;

export default function SpaceBookingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [spaces, setSpaces] = useState([]);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchSpaces() {
      setLoadingSpaces(true);
      try {
        const res = await fetch(`${API_URL}/spaces`);
        if (!res.ok) {
          throw new Error(`Failed to load spaces (${res.status})`);
        }
        const data = await res.json();
        if (!ignore && Array.isArray(data)) {
          setSpaces(data);
          if (data.length > 0) {
            setSpaceId(data[0].id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load available spaces.');
        }
      } finally {
        if (!ignore) {
          setLoadingSpaces(false);
        }
      }
    }

    fetchSpaces();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!spaceId) {
      setError('Please select a study space.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login', { replace: true, state: { from: location } });
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId,
          date,
          startTime,
          endTime,
        }),
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        navigate('/login', { replace: true, state: { from: location } });
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
        throw new Error(msg || `Booking failed (${res.status})`);
      }

      setSuccess('Study space booked successfully.');
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (err) {
      setError(err.message || 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="booking-page">
      <form className="booking-card" onSubmit={handleSubmit}>
        <h1>Book a Study Space</h1>

        {error && (
          <p className="booking-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="booking-success" role="status">
            {success}
          </p>
        )}

        <label className="booking-field">
          <span>Space</span>
          <select
            value={spaceId}
            onChange={(e) => setSpaceId(e.target.value)}
            disabled={loadingSpaces || spaces.length === 0}
            required
          >
            {loadingSpaces && <option value="">Loading spaces...</option>}
            {!loadingSpaces && spaces.length === 0 && (
              <option value="">No spaces available</option>
            )}
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name} (Capacity: {space.capacity})
              </option>
            ))}
          </select>
        </label>

        <label className="booking-field">
          <span>Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <div className="booking-time-row">
          <label className="booking-field">
            <span>Start Time</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </label>

          <label className="booking-field">
            <span>End Time</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </label>
        </div>

        <button
          type="submit"
          className="booking-submit"
          disabled={submitting || loadingSpaces}
        >
          {submitting ? 'Submitting...' : 'Reserve Space'}
        </button>
      </form>
    </main>
  );
}
