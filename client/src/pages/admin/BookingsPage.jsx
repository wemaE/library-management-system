import { useState, useEffect } from 'react';
import './AdminPages.css';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchBookings() {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');

      try {
        const res = await fetch(`${API_URL}/bookings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          throw new Error(`Failed to load bookings (${res.status})`);
        }
        const data = await res.json();
        if (!ignore && Array.isArray(data)) {
          setBookings(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load bookings.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchBookings();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main className="admin-page">
      <h1>Space Bookings</h1>

      {loading && <p className="admin-status">Loading bookings...</p>}
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <p className="admin-status">No bookings found.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Patron</th>
                <th>Space</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.user?.name || booking.user?.email}</td>
                  <td>{booking.space?.name}</td>
                  <td>{booking.date}</td>
                  <td>
                    {booking.startTime} - {booking.endTime}
                  </td>
                  <td>{booking.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
