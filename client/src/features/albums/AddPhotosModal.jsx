import { useState } from 'react';
import { Button, EmptyState, Icon, Modal } from '@/components/common';
import { GENERAL_ALBUM_ID } from '@/utils/constants';
import { pluralize } from '@/utils/formatters';
import './AddPhotosModal.css';

/**
 * Pick existing photos to put into an album.
 * Photos that are already in another album are moved here.
 */
export default function AddPhotosModal({ album, photos, albums, albumIdOf, onAdd, onClose }) {
  const [picked, setPicked] = useState(() => new Set());

  const available = photos.filter((p) => albumIdOf(p.id) !== album.id);
  const nameOf = (photoId) => {
    const id = albumIdOf(photoId);
    return id === GENERAL_ALBUM_ID ? '' : albums.find((a) => a.id === id)?.name || '';
  };

  const toggle = (id) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allPicked = available.length > 0 && picked.size === available.length;
  const toggleAll = () => setPicked(allPicked ? new Set() : new Set(available.map((p) => p.id)));

  return (
    <Modal
      title={`Add photos to “${album.name}”`}
      wide
      onClose={onClose}
      footer={
        <>
          <span className="pick-footer__count">{pluralize(picked.size, 'photo')} selected</span>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!picked.size}
            onClick={() => {
              onAdd([...picked]);
              onClose();
            }}
          >
            <Icon name="plus" size={14} /> Add {picked.size > 0 ? pluralize(picked.size, 'photo') : 'photos'}
          </Button>
        </>
      }
    >
      {available.length ? (
        <>
          <div className="pick-head">
            <p className="dialog__text">
              Choose photos from your gallery. Photos that are in another album will be moved here.
            </p>
            <Button size="sm" variant="ghost" onClick={toggleAll}>
              {allPicked ? 'Clear selection' : 'Select all'}
            </Button>
          </div>
          <ul className="pick-grid">
            {available.map((p) => {
              const selected = picked.has(p.id);
              const from = nameOf(p.id);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className={`pick-item${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    aria-label={p.title}
                    onClick={() => toggle(p.id)}
                  >
                    <img src={p.url} alt="" loading="lazy" />
                    {selected && (
                      <span className="pick-item__check">
                        <Icon name="check" size={12} stroke={3} />
                      </span>
                    )}
                    {from && <span className="pick-item__from">In {from}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <EmptyState
          compact
          icon="image"
          title={photos.length ? 'Nothing left to add' : 'No photos yet'}
          text={
            photos.length
              ? 'All your photos are already in this album.'
              : 'Upload photos first, then add them to an album.'
          }
        />
      )}
    </Modal>
  );
}
