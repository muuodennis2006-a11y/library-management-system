import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export default function AdminPage() {
  const { token, user } = useAuth();
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const loadAdminData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [reqRes, bookRes] = await Promise.all([
        fetch(`${API_URL}/borrow-requests`, { headers, signal }),
        fetch(`${API_URL}/bookings`, { headers, signal }),
      ]);
      if (!reqRes.ok || !bookRes.ok) {
        throw new Error('Librarian permissions are required to view admin records.');
      }
      const [reqData, bookData] = await Promise.all([reqRes.json(), bookRes.json()]);
      setBorrowRequests(Array.isArray(reqData) ? reqData : []);
      setBookings(Array.isArray(bookData) ? bookData : []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [token]);
  useEffect(() => {
    const controller = new AbortController();
    loadAdminData(controller.signal);
    return () => controller.abort();
  }, [loadAdminData]);
  const handleUpdateBorrowStatus = async (id, status) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not update borrow request status.');
      }
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Update failed.');
    }
  };
  if (user?.role !== 'LIBRARIAN') {
    return (
      <div className="state-panel error" role="alert">
        <ShieldCheck className="state-icon" size={32} />
        <h2>Librarian Access Only</h2>
        <p>Sign in with a LIBRARIAN account to manage borrow requests and bookings.</p>
      </div>
    );
  }
  return (
    <div>
      <header className="hero-header">
        <h1 className="hero-title">Librarian Administration</h1>
        <p className="hero-copy">
          Approve or return patron borrow requests and monitor all study space reservations.
        </p>
      </header>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {loading ? (
        <p>Loading admin records...</p>
      ) : (
        <div className="booking-layout">
          <section>
            <h2>Borrow Requests ({borrowRequests.length})</h2>
            <div className="list-stack">
              {borrowRequests.map((item) => (
                <div key={item.id} className="list-item">
                  <div>
                    <strong>{item.book?.title}</strong>
                    <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                      {item.user?.name} ({item.user?.email}) &middot; {item.status}
                    </p>
                    <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                      Due {new Date(item.dueDate).toLocaleDateString()}
                      {item.fineAmount > 0 ? ` · Fine $${item.fineAmount.toFixed(2)}` : ''}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {item.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleUpdateBorrowStatus(item.id, 'APPROVED')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleUpdateBorrowStatus(item.id, 'REJECTED')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {(item.status === 'APPROVED' || item.status === 'OVERDUE') && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleUpdateBorrowStatus(item.id, 'RETURNED')}
                      >
                        Mark Returned
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2>All Space Bookings ({bookings.length})</h2>
            <div className="list-stack">
              {bookings.map((b) => (
                <div key={b.id} className="list-item">
                  <div>
                    <strong>{b.space?.name}</strong>
                    <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                      {b.user?.name} ({b.user?.email})
                    </p>
                    <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                      {String(b.date).slice(0, 10)} &middot; {b.startTime}–{b.endTime} &middot; {b.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}