import { NavLink } from 'react-router-dom';
import './AlbumTabs.css';

const TABS = [
  { to: '/albums', label: 'All albums', end: true },
  { to: '/albums/college', label: 'College photos' },
  { to: '/albums/tours', label: 'Tour photos' },
];

/** Switches between all albums and the two dedicated sections. */
export default function AlbumTabs() {
  return (
    <nav className="album-tabs" aria-label="Album sections">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) => `album-tabs__link${isActive ? ' is-active' : ''}`}
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
