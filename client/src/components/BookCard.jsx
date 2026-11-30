import { BookmarkCheck, BookmarkPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookCard({ book }) {
  const { items, addBook, removeBook } = useReadingList();
  const isAvailable = book.availableCopies > 0;
  const inReadingList = items.some((item) => item.id === book.id);

  const handleToggle = () => {
    if (inReadingList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  };

  return (
    <article className="book-card">
      <Link to={`/books/${book.id}`} className="book-card-link">
        <div className="book-card-top">
          <span className="genre-tag">
            {book.genre?.name ?? 'General'}
          </span>
          <span className={`availability-tag ${isAvailable ? '' : 'out'}`}>
            {book.availableCopies}/{book.totalCopies} available
          </span>
        </div>

        <h2 className="book-title">{book.title}</h2>
        <p className="book-author">by {book.author}</p>

        {book.description && (
          <p className="book-desc">{book.description}</p>
        )}
      </Link>

      <div className="book-card-footer">
        <button
          type="button"
          className={`btn btn-sm ${inReadingList ? 'btn-secondary' : 'btn-primary'}`}
          onClick={handleToggle}
        >
          {inReadingList ? <BookmarkCheck size={14} /> : <BookmarkPlus size={14} />}
          {inReadingList ? 'Saved' : 'Add to List'}
        </button>

        <Link to={`/books/${book.id}`} className="book-cta">
          Details &rarr;
        </Link>
      </div>
    </article>
  );
}
