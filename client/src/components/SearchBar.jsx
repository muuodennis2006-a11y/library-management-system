import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      onSearch(value.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [value, onSearch]);
  return (
    <div className="search-wrap">
      <Search className="search-icon" size={18} aria-hidden="true" />
      <input
        type="search"
        className="search-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search books by title or author..."
        aria-label="Search books by title or author"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={() => setValue('')}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}