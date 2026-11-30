import { BookMarked, BookOpen, CalendarClock, LogOut, ShieldCheck } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';
export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { count, restoreGuestListOnLogout } = useReadingList();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    restoreGuestListOnLogout();
    navigate('/');
  };
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <BookOpen size={22} />
          <span>Athenaeum Library</span>
        </Link>
        <div className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Catalog
          </NavLink>
          <NavLink
            to="/reading-list"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <BookMarked size={16} />
            <span>Reading List</span>
            <span className="nav-badge" aria-label="Reading list count">
              {count}
            </span>
          </NavLink>
          <NavLink
            to="/spaces"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <CalendarClock size={16} />
            <span>Book a Space</span>
          </NavLink>
          {user?.role === 'LIBRARIAN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <ShieldCheck size={16} />
              <span>Admin</span>
            </NavLink>
          )}
        </div>
        <div className="nav-auth">
          {isAuthenticated ? (
            <>
              <span className="nav-user">
                {user?.name || user?.email}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}