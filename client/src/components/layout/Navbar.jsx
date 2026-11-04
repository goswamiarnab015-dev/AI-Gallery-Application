import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import useClickOutside from '@/hooks/useClickOutside';
import { Avatar, Button, Icon } from '@/components/common';
import { APP_NAME } from '@/utils/constants';
import './Navbar.css';

const PUBLIC_LINKS = [{ to: '/', label: 'Home', icon: 'home', end: true }];

const PRIVATE_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/gallery', label: 'Gallery', icon: 'grid' },
  { to: '/albums', label: 'Albums', icon: 'folder' },
  { to: '/profile', label: 'My Profile', icon: 'user' },
  { to: '/settings', label: 'Settings', icon: 'edit' },
];

const linkClass = ({ isActive }) => `navbar__link${isActive ? ' is-active' : ''}`;

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close);

  // Close the mobile menu on navigation and on Escape.
  useEffect(() => close(), [pathname, close]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  const handleLogout = () => {
    logout();
    close();
    navigate('/', { replace: true });
  };

  const links = isAuthenticated ? [...PUBLIC_LINKS, ...PRIVATE_LINKS] : PUBLIC_LINKS;

  return (
    <header className="navbar" ref={ref}>
      <div className="navbar__inner container">
        <Link to="/" className="brand" aria-label={`${APP_NAME} home`}>
          <span className="brand__mark" aria-hidden="true" />
          {APP_NAME}
        </Link>

        <nav id="main-navigation" className={`navbar__menu${open ? ' is-open' : ''}`} aria-label="Main">
          <ul className="navbar__links">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={linkClass}>
                  <Icon name={l.icon} size={16} />
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="navbar__actions">
            <span className="status">ONLINE</span>
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/profile"
                  className={({ isActive }) => `navbar__user${isActive ? ' is-active' : ''}`}
                  title="My Profile"
                >
                  <Avatar user={user} size={32} />
                  <span className="navbar__user-name">{user?.name}</span>
                </NavLink>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <Icon name="logout" size={14} />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/auth" variant="outline" size="sm">
                  Sign in
                </Button>
                <Button as={Link} to="/auth?mode=register" size="sm">
                  Get started
                </Button>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="navbar__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
    </header>
  );
}