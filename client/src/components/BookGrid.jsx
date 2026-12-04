import { useState, useEffect } from 'react';
import BookCard from './BookCard.jsx';
import './BookGrid.css';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookGrid({ search, genreId, sort }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchBooks() {
      setLoading(true);
      setError('');

      const params = new URLSearchParams();
      if (genreId) params.set('genreId', genreId);
      if (search) params.set('search', search);
      if (sort) params.set('sort', sort);

      const queryString = params.toString();
      const url = queryString
        ? `${API_URL}/books?${queryString}`
        : `${API_URL}/books`;

      try {
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Failed to load books (${res.status})`);
        }
        const payload = await res.json();
        if (!ignore) {
          const items = Array.isArray(payload) ? payload : payload.data || [];
          setBooks(items);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load books.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => {
      ignore = true;
    };
  }, [search, genreId, sort, retryCount]);

  if (loading) {
    return (
      <div className="book-grid" aria-busy="true" aria-label="Loading books">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="book-skeleton">
            <div className="book-skeleton-cover" />
            <div className="book-skeleton-line" />
            <div className="book-skeleton-line short" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="book-grid-state" role="alert">
        <p className="book-grid-error">{error}</p>
        <button
          type="button"
          className="retry-button"
          onClick={() => setRetryCount((c) => c + 1)}
        >
          Retry
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return <p className="book-grid-state">No books found</p>;
  }

  // The backend orders books by createdAt desc and does not sort by title/author,
  // so client-side sorting is applied here when a sort field is selected.
  const displayedBooks = sort
    ? [...books].sort((a, b) =>
        (a[sort] || '').localeCompare(b[sort] || '', undefined, {
          sensitivity: 'base',
        }),
      )
    : books;

  return (
    <div className="book-grid">
      {displayedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
