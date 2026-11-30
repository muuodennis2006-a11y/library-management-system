import { Link } from 'react-router-dom';
export default function BookCard({ book }) {
  const isAvailable = book.availableCopies > 0;
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div>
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
      </div>
      <div className="book-card-footer">
        <span>{book.publishedYear ? `Published ${book.publishedYear}` : `ISBN ${book.isbn}`}</span>
        <span className="book-cta">View details &rarr;</span>
      </div>
    </Link>
  );
}