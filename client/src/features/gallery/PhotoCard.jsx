import { Icon } from '@/components/common';
import './PhotoCard.css';

export default function PhotoCard({ photo, onOpen }) {
  return (
    <button type="button" className="photo-card" onClick={() => onOpen(photo)} aria-label={`Open ${photo.title}`}>
      <span className="photo-card__media">
        <img src={photo.url} alt={photo.title} loading="lazy" />
      </span>
      {photo.favorite && (
        <span className="photo-card__fav" aria-label="Favourite">
          <Icon name="heart" size={14} />
        </span>
      )}
      <span className="photo-card__meta">
        <span className="photo-card__title">{photo.title}</span>
        {typeof photo.score === 'number' ? (
          <span className="photo-card__tag">{(photo.score * 100).toFixed(0)}% match</span>
        ) : (
          photo.tags[0] && <span className="photo-card__tag">{photo.tags[0]}</span>
        )}
      </span>
    </button>
  );
}
