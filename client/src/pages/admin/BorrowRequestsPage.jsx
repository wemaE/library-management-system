import { useState, useEffect } from 'react';
import './AdminPages.css';

const API_URL = import.meta.env.VITE_API_URL;
const STATUS_OPTIONS = ['PENDING', 'APPROVED', 'RETURNED', 'OVERDUE', 'REJECTED'];

export default function BorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchRequests() {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');

      try {
        const res = await fetch(`${API_URL}/borrow-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          throw new Error(`Failed to load borrow requests (${res.status})`);
        }
        const data = await res.json();
        if (!ignore && Array.isArray(data)) {
          setRequests(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load borrow requests.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchRequests();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleStatusChange(id, status) {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        throw new Error(`Failed to update status (${res.status})`);
      }
      const updated = await res.json();
      setRequests((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
    } catch (err) {
      setError(err.message || 'Unable to update borrow request.');
    }
  }

  return (
    <main className="admin-page">
      <h1>Borrow Requests</h1>

      {loading && <p className="admin-status">Loading borrow requests...</p>}
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && requests.length === 0 && (
        <p className="admin-status">No borrow requests found.</p>
      )}

      {!loading && requests.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Patron</th>
                <th>Book</th>
                <th>Status</th>
                <th>Fine</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id}>
                  <td>{req.user?.name || req.user?.email}</td>
                  <td>{req.book?.title}</td>
                  <td>
                    <select
                      value={req.status}
                      onChange={(e) =>
                        handleStatusChange(req.id, e.target.value)
                      }
                      aria-label={`Status for ${req.book?.title}`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>${Number(req.fineAmount || 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
