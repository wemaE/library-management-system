import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import './BookDetail.css';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);
  const { readingList, dispatch } = useReadingList();
  const isInReadingList = book
    ? readingList.some((item) => item.id === book.id)
    : false;

  useEffect(() => {
    let ignore = false;

    async function fetchBook() {
      setLoading(true);
      setError('');
      setImgError(false);

      try {
        const res = await fetch(`${API_URL}/books/${id}`);
        if (res.status === 404) {
          throw new Error('Book not found');
        }
        if (!res.ok) {
          throw new Error(`Failed to load book (${res.status})`);
        }
        const data = await res.json();
        if (!ignore) {
          setBook(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load book details.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchBook();

    return () => {
      ignore = true;
    };
  }, [id]);

  return (
    <main className="detail-page">
      <Link to="/" className="detail-back-link">
        &larr; Back to Catalog
      </Link>

      {loading && <p className="detail-status">Loading book details...</p>}

      {!loading && error && (
        <p className="detail-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && book && (
        <article className="detail-card">
          <div className="detail-cover">
            {book.coverImage && !imgError ? (
              <img
                src={book.coverImage}
                alt={book.title}
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="detail-placeholder">No Cover</div>
            )}
          </div>

          <div className="detail-info">
            <h1>{book.title}</h1>
            <p className="detail-author">by {book.author}</p>

            <dl className="detail-meta">
              <div>
                <dt>Genre</dt>
                <dd>{book.genre?.name || 'Uncategorized'}</dd>
              </div>
              <div>
                <dt>ISBN</dt>
                <dd>{book.isbn}</dd>
              </div>
              <div>
                <dt>Total Copies</dt>
                <dd>{book.totalCopies}</dd>
              </div>
            </dl>

            <p className="detail-description">
              {book.description || 'No description available.'}
            </p>

            <button
              type="button"
              className={`reading-list-btn ${isInReadingList ? 'remove' : ''}`}
              onClick={() =>
                dispatch({
                  type: isInReadingList ? 'REMOVE_BOOK' : 'ADD_BOOK',
                  payload: isInReadingList ? book.id : book,
                })
              }
            >
              {isInReadingList ? 'Remove from Reading List' : 'Add to Reading List'}
            </button>
          </div>
        </article>
      )}
    </main>
  );
}
