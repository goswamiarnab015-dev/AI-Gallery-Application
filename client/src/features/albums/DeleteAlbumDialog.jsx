import { useState } from 'react';
import { ConfirmDialog } from '@/components/common';
import { pluralize } from '@/utils/formatters';

/** Asks before deleting an album. Photos are never deleted — they move to General. */
export default function DeleteAlbumDialog({ album, onDelete, onClose }) {
  const [error, setError] = useState('');
  const noun = album.kind === 'tour' ? 'tour' : 'album';

  const confirm = () => {
    try {
      onDelete(album);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <ConfirmDialog
      title={`Delete ${noun}?`}
      confirmLabel={`Delete ${noun}`}
      danger
      error={error}
      onConfirm={confirm}
      onCancel={onClose}
    >
      <strong>“{album.name}”</strong> will be deleted.{' '}
      {album.count > 0
        ? `Its ${pluralize(album.count, 'photo')} will not be deleted — they will move to General.`
        : 'This cannot be undone.'}
    </ConfirmDialog>
  );
}
