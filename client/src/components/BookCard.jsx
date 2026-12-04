import { useState } from 'react';
import { Link } from 'react-router-dom';
import './BookCard.css';

export default function BookCard({ book }) {
  const [imgError, setImgError] = useState(false);
  const showCover = Boolean(book.coverImage) && !imgError;

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="book-card-cover">
        {showCover ? (
          <img
            src={book.coverImage}
            alt={book.title}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="book-card-placeholder">No Cover</div>
        )}
      </div>
      <div className="book-card-body">
        <h3 className="book-card-title">{book.title}</h3>
        <p className="book-card-author">{book.author}</p>
        {book.genre?.name && (
          <span className="book-card-genre">{book.genre.name}</span>
        )}
      </div>
    </Link>
  );
}
