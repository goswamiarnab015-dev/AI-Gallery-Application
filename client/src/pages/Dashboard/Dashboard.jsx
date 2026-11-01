import { Link } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Button, EmptyState, Icon, Spinner } from '@/components/common';
import usePhotos from '@/features/gallery/usePhotos';
import UploadPanel from '@/features/gallery/UploadPanel';
import useAlbums from '@/features/albums/useAlbums';
import useAuth from '@/hooks/useAuth';
import { formatBytes, formatDate, pluralize, topTags } from '@/utils/formatters';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const { photos, loading, error, upload, refresh } = usePhotos();
  const { albums, assignPhotos } = useAlbums(photos);

  const totalSize = photos.reduce((s, p) => s + (Number(p.size) || 0), 0);
  const uniqueTags = new Set(photos.flatMap((p) => p.tags)).size;
  const tags = topTags(photos, 6);
  const max = tags[0]?.[1] || 1;
  const recent = photos.slice(0, 5);
  const filledAlbums = albums.filter((a) => a.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
  const show = (v) => (loading || error ? '—' : v);

  const firstName = user?.name?.split(' ')[0];

  return (
    <div className="container page">
      <PageHeader
        title={firstName ? `Welcome, ${firstName}` : 'Dashboard'}
        subtitle="An overview of your photo collection."
        actions={
          <Button as={Link} to="/gallery">
            Open gallery <Icon name="arrow" size={14} />
          </Button>
        }
      />

      {error && (
        <div className="dash-alert">
          <Alert
            type="error"
            action={
              <Button size="sm" variant="outline" onClick={refresh}>
                Retry
              </Button>
            }
          >
            Could not load your photos. {error}
          </Alert>
        </div>
      )}

      <div className="stats">
        <div className="stat stat--accent">
          <span className="label">Total photos</span>
          <strong>{show(photos.length)}</strong>
        </div>
        <div className="stat">
          <span className="label">Storage used</span>
          <strong>{show(formatBytes(totalSize))}</strong>
        </div>
        <div className="stat">
          <span className="label">Favourites</span>
          <strong>{show(photos.filter((p) => p.favorite).length)}</strong>
        </div>
        <div className="stat">
          <span className="label">AI tags</span>
          <strong>{show(uniqueTags)}</strong>
        </div>
      </div>

      <div className="dash-grid">
        <section className="panel">
          <header className="panel__head">
            <h2 className="panel__title">Recent uploads</h2>
            {photos.length > 0 && (
              <Link to="/gallery" className="panel__link">
                View all
              </Link>
            )}
          </header>
          <div className="panel__body">
            {loading ? (
              <div className="center-block">
                <Spinner label="Loading" />
              </div>
            ) : recent.length ? (
              <ul className="recent">
                {recent.map((p) => (
                  <li key={p.id} className="recent__row">
                    <img src={p.url} alt="" loading="lazy" />
                    <div className="recent__info">
                      <span className="recent__title">{p.title}</span>
                      <span className="recent__tags">{p.tags.length ? p.tags.join(' · ') : 'No tags'}</span>
                    </div>
                    <span className="recent__date">{formatDate(p.createdAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                compact
                icon="image"
                title="No photos uploaded yet"
                text="Your latest uploads will appear here."
              />
            )}
          </div>
        </section>

        <div className="dash-side">
          <section className="panel">
            <header className="panel__head">
              <h2 className="panel__title">Upload photos</h2>
            </header>
            <div className="panel__body">
              <UploadPanel upload={upload} albums={albums} onAssign={assignPhotos} />
            </div>
          </section>

          <section className="panel">
            <header className="panel__head">
              <h2 className="panel__title">Albums</h2>
              <Link to="/albums" className="panel__link">
                {filledAlbums.length ? 'View all' : 'Open albums'}
              </Link>
            </header>
            <div className="panel__body">
              {loading ? (
                <div className="center-block">
                  <Spinner label="Loading" />
                </div>
              ) : filledAlbums.length ? (
                <ul className="album-list">
                  {filledAlbums.map((a) => (
                    <li key={a.id}>
                      <Link to={`/albums/${a.id}`} className="album-list__row">
                        <img src={a.cover} alt="" loading="lazy" />
                        <span className="album-list__name">{a.name}</span>
                        <span className="album-list__count">{pluralize(a.count, 'photo')}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  compact
                  icon="folder"
                  title="No albums in use yet"
                  text="Upload photos, then organise them into albums, college photos and tours."
                />
              )}
            </div>
          </section>

          <section className="panel">
            <header className="panel__head">
              <h2 className="panel__title">Top AI tags</h2>
            </header>
            <div className="panel__body">
              {loading ? (
                <div className="center-block">
                  <Spinner label="Loading" />
                </div>
              ) : tags.length ? (
                <ul className="tag-bars">
                  {tags.map(([tag, n]) => (
                    <li className="tag-bars__row" key={tag}>
                      <span className="tag-bars__name">{tag}</span>
                      <span className="tag-bars__track">
                        <span className="tag-bars__fill" style={{ width: `${(n / max) * 100}%` }} />
                      </span>
                      <span className="tag-bars__count">{n}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  compact
                  icon="spark"
                  title="No tags yet"
                  text="Tags are generated automatically after you upload photos."
                />
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
