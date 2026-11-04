import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Avatar, Button, Icon } from '@/components/common';
import useAuth from '@/hooks/useAuth';
import usePhotos from '@/features/gallery/usePhotos';
import { formatDate } from '@/utils/formatters';
import './Profile.css';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { photos, loading } = usePhotos();
  const location = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(location.state?.notice || '');

  // Clear the one-time success message from history so a refresh doesn't show it again.
  useEffect(() => {
    if (location.state?.notice) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  // Pull the latest profile from the backend (GET /users/me). If the request
  // fails, the details saved at sign-in are shown instead.
  useEffect(() => {
    refreshUser().catch(() => {});
  }, [refreshUser]);

  const details = [
    { icon: 'user', label: 'Full name', value: user?.name },
    { icon: 'mail', label: 'Email address', value: user?.email },
    user?.createdAt && { icon: 'calendar', label: 'Member since', value: formatDate(user.createdAt) },
  ].filter(Boolean);

  const count = (v) => (loading ? '—' : v);

  return (
    <div className="container page">
      <PageHeader
        title="My Profile"
        subtitle="View and manage your account information."
        actions={
          <>
            <Button as={Link} to="/settings" variant="outline">
              Settings
            </Button>
            <Button as={Link} to="/profile/edit">
              <Icon name="edit" size={14} /> Edit profile
            </Button>
          </>
        }
      />

      {notice && (
        <div className="profile-notice">
          <Alert type="success" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        </div>
      )}

      <div className="profile-grid">
        <section className="profile-card">
          <Avatar user={user} size={112} />
          <div>
            <h2 className="profile-card__name">{user?.name || 'Unnamed user'}</h2>
            <p className="profile-card__email">{user?.email}</p>
          </div>
          <Button as={Link} to="/profile/edit" variant="outline" fullWidth>
            <Icon name="edit" size={14} /> Edit profile
          </Button>
        </section>

        <div className="profile-main">
          <section className="panel">
            <header className="panel__head">
              <h2 className="panel__title">Account details</h2>
            </header>
            <dl className="details">
              {details.map((d) => (
                <div className="details__row" key={d.label}>
                  <dt>
                    <Icon name={d.icon} size={16} />
                    {d.label}
                  </dt>
                  <dd>{d.value || <span className="details__empty">Not provided</span>}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="panel">
            <header className="panel__head">
              <h2 className="panel__title">Activity</h2>
              <Link to="/gallery" className="panel__link">
                Open gallery
              </Link>
            </header>
            <div className="panel__body profile-stats">
              <div className="profile-stat">
                <span className="label">Photos uploaded</span>
                <strong>{count(photos.length)}</strong>
              </div>
              <div className="profile-stat">
                <span className="label">Favourites</span>
                <strong>{count(photos.filter((p) => p.favorite).length)}</strong>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}