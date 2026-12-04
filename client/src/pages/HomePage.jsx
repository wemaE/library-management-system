import { useState, useEffect, useCallback } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';
import './HomePage.css';

const API_URL = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [filters, setFilters] = useState({
    search: '',
    genreId: '',
    sort: '',
  });
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    let ignore = false;

    async function fetchGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`);
        if (!res.ok) return;
        const data = await res.json();
        if (!ignore && Array.isArray(data)) {
          setGenres(data);
        }
      } catch {
        // Keep genre filter at "All Genres" if genre list fails to load
      }
    }

    fetchGenres();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSearch = useCallback((value) => {
    setFilters((prev) => ({ ...prev, search: value }));
  }, []);

  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <h1>Library Catalog</h1>
        <p>Browse, filter, and search available titles.</p>
      </header>

      <section className="catalog-controls" aria-label="Catalog filters">
        <SearchBar onSearch={handleSearch} />

        <select
          className="catalog-select"
          value={filters.genreId}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, genreId: e.target.value }))
          }
          aria-label="Filter by genre"
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          className="catalog-select"
          value={filters.sort}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, sort: e.target.value }))
          }
          aria-label="Sort books"
        >
          <option value="">Default Order</option>
          <option value="title">Sort by Title</option>
          <option value="author">Sort by Author</option>
        </select>
      </section>

      <BookGrid
        search={filters.search}
        genreId={filters.genreId}
        sort={filters.sort}
      />
    </main>
  );
}
