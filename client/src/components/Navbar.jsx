import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const { readingList } = useReadingList();
  const isAuthenticated = Boolean(localStorage.getItem('token'));

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/', { replace: true });
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Library Catalog
        </Link>

        <div className="navbar-links">
          <Link to="/">Catalog</Link>
          <Link to="/booking">Book a Space</Link>
          <span className="navbar-badge">
            Reading List ({readingList.length})
          </span>

          {isAuthenticated ? (
            <button
              type="button"
              className="navbar-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="navbar-cta">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
