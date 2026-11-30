import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, CheckCircle2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export default function ReadingListPage() {
  const { token } = useAuth();
  const { items, removeBook, clearList } = useReadingList();
  const [requests, setRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState('');
  const loadMyRequests = useCallback(async (signal) => {
    try {
      const res = await fetch(`${API_URL}/borrow-requests/my`, {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        setRequests(data);
      }
    } catch {
      // Ignore abort or transient fetch errors
    }
  }, [token]);
  useEffect(() => {
    const controller = new AbortController();
    loadMyRequests(controller.signal);
    return () => controller.abort();
  }, [loadMyRequests]);
  const handleSubmitBorrowRequest = async () => {
    if (items.length === 0) return;
    setError('');
    setSubmittedNotice('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookIds: items.map((book) => book.id),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Could not submit borrow request.';
        throw new Error(message);
      }
      const count = items.length;
      clearList();
      setSubmittedNotice(`Submitted borrow request for ${count} book(s).`);
      await loadMyRequests();
    } catch (err) {
      setError(err.message || 'Failed to submit borrow request.');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div>
      <div className="section-header-row">
        <div>
          <h1 className="hero-title">My Reading List</h1>
          <p className="hero-copy">
            Review your saved books, remove titles, or submit borrow requests to the library.
          </p>
        </div>
        {items.length > 0 && (
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearList}
              disabled={submitting}
            >
              Clear List
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSubmitBorrowRequest}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : `Submit Borrow Request (${items.length})`}
            </button>
          </div>
        )}
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {submittedNotice && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={16} style={{ verticalAlign: 'text-bottom', marginRight: '0.4rem' }} />
          {submittedNotice}
        </div>
      )}
      {items.length === 0 ? (
        <div className="state-panel">
          <BookMarked className="state-icon" size={32} />
          <h2>Your reading list is empty</h2>
          <p>Browse the catalog and add books you want to borrow.</p>
          <Link to="/" className="btn btn-primary">
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="list-stack">
          {items.map((book) => (
            <div key={book.id} className="list-item">
              <div>
                <Link to={`/books/${book.id}`} className="book-title" style={{ margin: 0 }}>
                  {book.title}
                </Link>
                <p className="book-author">
                  by {book.author} &middot; {book.availableCopies}/{book.totalCopies} available
                </p>
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeBook(book.id)}
              >
                <Trash2 size={15} />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      <section style={{ marginTop: '2.25rem' }}>
        <h2>My Borrow Requests ({requests.length})</h2>
        {requests.length === 0 ? (
          <p className="book-author">No borrow requests submitted yet.</p>
        ) : (
          <div className="list-stack">
            {requests.map((reqItem) => (
              <div key={reqItem.id} className="list-item">
                <div>
                  <strong>{reqItem.book?.title}</strong>
                  <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                    Due: {new Date(reqItem.dueDate).toLocaleDateString()}
                    {reqItem.fineAmount > 0 ? ` · Fine: $${reqItem.fineAmount.toFixed(2)}` : ''}
                  </p>
                </div>
                <span className="genre-tag">{reqItem.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}