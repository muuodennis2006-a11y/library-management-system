import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [page, setPage] = useState(1);
  const [resetCount, setResetCount] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function loadGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data)) {
          setGenres(data);
        }
      } catch {
        // Genre filter safely stays with "All Genres" if genres fail to load
      }
    }
    loadGenres();
    return () => controller.abort();
  }, []);
  const handleSearch = useCallback((term) => {
    setSearch(term);
    setPage(1);
  }, []);
  const handleGenreChange = (e) => {
    setGenreId(e.target.value);
    setPage(1);
  };
  const handleResetFilters = () => {
    setGenreId('');
    setSearch('');
    setSortBy('default');
    setPage(1);
    setResetCount((c) => c + 1);
  };
  return (
    <div>
      <header className="hero-header">
        <h1 className="hero-title">Library Book Catalog</h1>
        <p className="hero-copy">
          Browse available titles across genres, search by title or author, and inspect real-time copy availability.
        </p>
      </header>
      <div className="controls-bar">
        <SearchBar key={resetCount} onSearch={handleSearch} />
        <div className="filter-group">
          <label htmlFor="genre-filter" className="filter-label">
            Genre
          </label>
          <select
            id="genre-filter"
            className="filter-select"
            value={genreId}
            onChange={handleGenreChange}
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={String(genre.id)}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="sort-select" className="filter-label">
            Sort
          </label>
          <select
            id="sort-select"
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Default Order</option>
            <option value="title-asc">Title (A–Z)</option>
            <option value="title-desc">Title (Z–A)</option>
            <option value="author-asc">Author (A–Z)</option>
            <option value="author-desc">Author (Z–A)</option>
          </select>
        </div>
      </div>
      <BookGrid
        genreId={genreId}
        search={search}
        sortBy={sortBy}
        page={page}
        onPageChange={setPage}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}