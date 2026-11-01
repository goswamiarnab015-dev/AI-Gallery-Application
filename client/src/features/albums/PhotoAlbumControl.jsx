import { useState } from 'react';
import { Button, Input } from '@/components/common';
import './PhotoAlbumControl.css';

/**
 * "Album" selector shown inside the photo viewer.
 * onChange(albumId) moves the photo; onRemove (optional) sends it back to General.
 */
export default function PhotoAlbumControl({ albums, value, onChange, onRemove }) {
  const [error, setError] = useState('');

  const run = (action) => {
    setError('');
    try {
      action();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="album-control">
      <Input
        as="select"
        label="Album"
        value={value}
        error={error}
        onChange={(e) => run(() => onChange(e.target.value))}
      >
        {albums.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </Input>
      {onRemove && (
        <Button size="sm" variant="ghost" onClick={() => run(onRemove)}>
          Remove from album
        </Button>
      )}
    </div>
  );
}
