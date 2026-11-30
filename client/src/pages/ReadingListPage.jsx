import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, CheckCircle2, Trash2 } from 'lucide-react';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const [submittedNotice, setSubmittedNotice] = useState('');

  const handleSubmitBorrowRequest = () => {
    if (items.length === 0) return;
    const titles = items.map((book) => book.title).join(', ');
    setSubmittedNotice(
      `Borrow request prepared for ${items.length} book(s): ${titles}.`,
    );
    clearList();
  };

  return (
    <div>
      <div className="section-header-row">
        <div>
          <h1 className="hero-title">My Reading List</h1>
          <p className="hero-copy">
            Review your saved books, remove titles, or submit a borrow request.
          </p>
        </div>

        {items.length > 0 && (
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearList}
            >
              Clear List
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSubmitBorrowRequest}
            >
              Submit Borrow Request ({items.length})
            </button>
          </div>
        )}
      </div>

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
    </div>
  );
}
