import { BookOpen } from 'lucide-react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
export default function App() {
  return (
    <div className="app-shell">
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            <BookOpen size={22} />
            <span>Athenaeum Library</span>
          </Link>
          <span className="brand-subtitle">Patron Catalog &amp; Search</span>
        </div>
      </nav>
      <main className="page-container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}