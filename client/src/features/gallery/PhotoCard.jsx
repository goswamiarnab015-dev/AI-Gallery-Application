import { Icon } from '@/components/common';
import './PhotoCard.css';

export default function PhotoCard({ photo, onOpen }) {
  const title = photo.title || 'Untitled';
  const tag = photo.tags?.[0];

  return (
    <button type="button" className="photo-card" onClick={() => onOpen(photo)} aria-label={`Open ${title}`}>
      <span className="photo-card__media">
        <img src={photo.url} alt={title} loading="lazy" decoding="async" />
      </span>
      {photo.favorite && (
        <span className="photo-card__fav" aria-label="Favourite">
          <Icon name="heart" size={14} />
        </span>
      )}
      <span className="photo-card__meta">
        <span className="photo-card__title">{title}</span>
        {typeof photo.score === 'number' ? (
          <span className="photo-card__tag">{(photo.score * 100).toFixed(0)}% match</span>
        ) : (
          tag && <span className="photo-card__tag">{tag}</span>
        )}
      </span>
    </button>
  );
}