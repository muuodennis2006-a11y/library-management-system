import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, BookOpen } from 'lucide-react';
import BookCard from './BookCard.jsx';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export default function BookGrid({
  genreId = '',
  search = '',
  sortBy = 'default',
  page = 1,
  onPageChange,
  onResetFilters,
}) {
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryTick, setRetryTick] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function fetchBooks() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', '12');
        if (genreId) {
          params.set('genreId', String(genreId));
        }
        if (search) {
          params.set('search', search);
        }
        const response = await fetch(`${API_URL}/books?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const payload = await response.json();
        setBooks(Array.isArray(payload.data) ? payload.data : []);
        setMeta(
          payload.meta ?? {
            total: Array.isArray(payload.data) ? payload.data.length : 0,
            page,
            limit: 12,
            totalPages: 1,
          },
        );
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load books from the library API.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    fetchBooks();
    return () => controller.abort();
  }, [genreId, search, page, retryTick]);
  const sortedBooks = useMemo(() => {
    const copy = [...books];
    switch (sortBy) {
      case 'title-asc':
        return copy.sort((a, b) => a.title.localeCompare(b.title));
      case 'title-desc':
        return copy.sort((a, b) => b.title.localeCompare(a.title));
      case 'author-asc':
        return copy.sort((a, b) => a.author.localeCompare(b.author));
      case 'author-desc':
        return copy.sort((a, b) => b.author.localeCompare(a.author));
      default:
        return copy;
    }
  }, [books, sortBy]);
  if (loading) {
    return (
      <div className="book-grid" aria-busy="true" aria-label="Loading books">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="skeleton-card">
            <div className="skeleton-line short" />
            <div className="skeleton-line title" />
            <div className="skeleton-line medium" />
            <div className="skeleton-line" />
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div className="state-panel error" role="alert">
        <AlertCircle className="state-icon" size={32} />
        <h2>Could not load catalog</h2>
        <p>{error}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setRetryTick((t) => t + 1)}
        >
          Try again
        </button>
      </div>
    );
  }
  if (sortedBooks.length === 0) {
    return (
      <div className="state-panel">
        <BookOpen className="state-icon" size={32} />
        <h2>No matching books found</h2>
        <p>Try adjusting your search query or clearing the selected genre filter.</p>
        {onResetFilters && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onResetFilters}
          >
            Reset filters
          </button>
        )}
      </div>
    );
  }
  return (
    <section>
      <div className="results-bar">
        <span>
          Showing <strong>{sortedBooks.length}</strong> of <strong>{meta.total}</strong> books
        </span>
        <span>
          Page {meta.page} of {Math.max(meta.totalPages, 1)}
        </span>
      </div>
      <div className="book-grid">
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
      {meta.totalPages > 1 && onPageChange && (
        <div className="pagination">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
          >
            Previous
          </button>
          <span>
            Page {meta.page} / {meta.totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}