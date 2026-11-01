import { useEffect, useState } from 'react';
import { Alert, Button, Icon } from '@/components/common';
import { formatBytes, formatDate } from '@/utils/formatters';
import './PhotoModal.css';

export default function PhotoModal({ photo, onClose, onDelete, onFavorite, extra }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!photo) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [photo, onClose]);

  useEffect(() => setError(''), [photo?.id]);

  if (!photo) return null;

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${photo.title}"? This cannot be undone.`)) run(() => onDelete(photo.id));
  };

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal__box"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-modal-title"
      >
        <div className="modal__media">
          <img src={photo.url} alt={photo.title} />
        </div>
        <div className="modal__side">
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>

          <h3 id="photo-modal-title">{photo.title}</h3>

          <dl className="modal__spec">
            <dt>Uploaded</dt>
            <dd>{formatDate(photo.createdAt)}</dd>
            <dt>Size</dt>
            <dd>{formatBytes(photo.size)}</dd>
            {typeof photo.score === 'number' && (
              <>
                <dt>AI match</dt>
                <dd>{(photo.score * 100).toFixed(1)}%</dd>
              </>
            )}
          </dl>

          <div>
            <span className="label">AI tags</span>
            {photo.tags.length ? (
              <div className="modal__tags">
                {photo.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            ) : (
              <p className="modal__muted">No tags available for this photo.</p>
            )}
          </div>

          {extra}

          {error && <Alert type="error">{error}</Alert>}

          <div className="modal__actions">
            <Button variant="outline" disabled={busy} onClick={() => run(() => onFavorite(photo.id))}>
              <Icon name="heart" size={14} /> {photo.favorite ? 'Remove from favourites' : 'Add to favourites'}
            </Button>
            <Button as="a" href={photo.url} download target="_blank" rel="noreferrer" variant="outline">
              <Icon name="download" size={14} /> Download
            </Button>
            <Button variant="danger" disabled={busy} onClick={handleDelete}>
              <Icon name="trash" size={14} /> Delete
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
