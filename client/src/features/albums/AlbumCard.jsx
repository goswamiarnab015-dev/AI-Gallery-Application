import { Link } from 'react-router-dom';
import { Icon } from '@/components/common';
import { pluralize } from '@/utils/formatters';
import AlbumMeta from './AlbumMeta';
import './AlbumCard.css';

const BADGES = { college: 'College', tour: 'Tour' };

export default function AlbumCard({ album, loading, onEdit, onDelete }) {
  return (
    <article className="album-card">
      <Link to={`/albums/${album.id}`} className="album-card__link" aria-label={`Open album ${album.name}`}>
        <span className="album-card__media">
          {album.cover ? (
            <img src={album.cover} alt="" loading="lazy" />
          ) : (
            <span className="album-card__placeholder">
              <Icon name="image" size={28} />
            </span>
          )}
        </span>
        <span className="album-card__body">
          <span className="album-card__title">{album.name}</span>
          {album.description && <span className="album-card__text">{album.description}</span>}
          <AlbumMeta album={album} />
          <span className="album-card__count">{loading ? 'Loading…' : pluralize(album.count, 'photo')}</span>
        </span>
      </Link>

      {BADGES[album.kind] && <span className="album-card__badge">{BADGES[album.kind]}</span>}

      {!album.locked && (
        <div className="album-card__actions">
          <button type="button" onClick={onEdit} aria-label={`Edit ${album.name}`} title="Edit">
            <Icon name="edit" size={14} />
          </button>
          <button
            type="button"
            className="is-danger"
            onClick={onDelete}
            aria-label={`Delete ${album.name}`}
            title="Delete"
          >
            <Icon name="trash" size={14} />
          </button>
        </div>
      )}
    </article>
  );
}
