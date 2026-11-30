import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, BookmarkCheck, BookmarkPlus } from 'lucide-react';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const { items, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });

        if (res.status === 404) {
          throw new Error('This book could not be found in the catalog.');
        }
        if (!res.ok) {
          throw new Error(`Failed to load book details (status ${res.status}).`);
        }

        const data = await res.json();
        setBook(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load book details.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  const inReadingList = book ? items.some((item) => item.id === book.id) : false;

  return (
    <div>
      <Link to="/" className="btn btn-secondary">
        <ArrowLeft size={16} />
        Back to Catalog
      </Link>

      {loading && (
        <div className="detail-card" aria-busy="true">
          <div className="skeleton-line short" />
          <div className="skeleton-line title" style={{ marginTop: '0.75rem' }} />
          <div className="skeleton-line medium" style={{ marginTop: '0.5rem' }} />
          <div className="skeleton-line" style={{ marginTop: '1.5rem', height: '80px' }} />
        </div>
      )}

      {!loading && error && (
        <div className="state-panel error" role="alert">
          <AlertCircle className="state-icon" size={32} />
          <h2>Book unavailable</h2>
          <p>{error}</p>
          <Link to="/" className="btn btn-primary">
            Return to Catalog
          </Link>
        </div>
      )}

      {!loading && !error && book && (
        <article className="detail-card">
          <div className="detail-header">
            <div>
              <span className="genre-tag">{book.genre?.name ?? 'General'}</span>
              <h1 className="detail-title">{book.title}</h1>
              <p className="detail-author">by {book.author}</p>
            </div>

            <button
              type="button"
              className={`btn ${inReadingList ? 'btn-secondary' : 'btn-primary'}`}
              onClick={() => (inReadingList ? removeBook(book.id) : addBook(book))}
            >
              {inReadingList ? <BookmarkCheck size={16} /> : <BookmarkPlus size={16} />}
              {inReadingList ? 'Remove from Reading List' : 'Add to Reading List'}
            </button>
          </div>

          <div className="detail-meta-grid">
            <div>
              <div className="detail-meta-label">ISBN</div>
              <div className="detail-meta-value">{book.isbn}</div>
            </div>
            <div>
              <div className="detail-meta-label">Published Year</div>
              <div className="detail-meta-value">{book.publishedYear ?? 'N/A'}</div>
            </div>
            <div>
              <div className="detail-meta-label">Available Copies</div>
              <div className="detail-meta-value">
                {book.availableCopies} of {book.totalCopies}
              </div>
            </div>
            <div>
              <div className="detail-meta-label">Genre</div>
              <div className="detail-meta-value">{book.genre?.name ?? 'General'}</div>
            </div>
          </div>

          <p className="detail-description">
            {book.description || 'No synopsis is currently available for this title.'}
          </p>
        </article>
      )}
    </div>
  );
}
