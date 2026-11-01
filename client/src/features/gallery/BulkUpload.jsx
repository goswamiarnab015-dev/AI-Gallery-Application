import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Icon, Input, Spinner } from '@/components/common';
import { validateFile } from '@/utils/validators';
import { formatBytes, pluralize } from '@/utils/formatters';
import { ACCEPTED_TYPES, GENERAL_ALBUM_ID, MAX_BULK_FILES, MAX_UPLOAD_MB } from '@/utils/constants';
import './UploadDropzone.css';
import './BulkUpload.css';

const fileKey = (f) => `${f.name}-${f.size}-${f.lastModified}`;
const MAX_ISSUES_SHOWN = 5;

/**
 * Select many photos, review them as thumbnails, then upload them all.
 *
 * onUpload(files, onProgress)  – the same upload function the single upload uses
 * onAssign(photoIds, albumId)  – puts the uploaded photos into the chosen album
 * fixedAlbum                   – when set, photos always go to this album (no selector)
 */
export default function BulkUpload({ onUpload, onAssign, albums = [], fixedAlbum }) {
  const inputRef = useRef(null);
  const urls = useRef(new Set()); // preview URLs to free when no longer needed

  const [items, setItems] = useState([]); // { id, file, url, error? }
  const [albumId, setAlbumId] = useState(fixedAlbum?.id || GENERAL_ALBUM_ID);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(0);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const created = urls.current;
    return () => created.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const makeUrl = (file) => {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return url;
  };
  const freeUrl = (url) => {
    URL.revokeObjectURL(url);
    urls.current.delete(url);
  };

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length || uploading) return;

    const known = new Set(items.map((i) => i.id));
    const accepted = [];
    const skipped = [];
    let overLimit = 0;

    incoming.forEach((file) => {
      const id = fileKey(file);
      const problem = validateFile(file) || (known.has(id) && 'Already selected');
      if (problem) skipped.push(`${file.name}: ${problem}`);
      else if (items.length + accepted.length >= MAX_BULK_FILES) overLimit += 1;
      else {
        known.add(id);
        accepted.push({ id, file, url: makeUrl(file) });
      }
    });

    if (overLimit) skipped.push(`${pluralize(overLimit, 'photo')} not added — the limit is ${MAX_BULK_FILES} photos at a time.`);
    setIssues(skipped);
    setError('');
    setSuccess('');
    if (accepted.length) setItems((prev) => [...prev, ...accepted]);
  };

  const removeItem = (id) => {
    const target = items.find((i) => i.id === id);
    if (target) freeUrl(target.url);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearAll = () => {
    items.forEach((i) => freeUrl(i.url));
    setItems([]);
    setIssues([]);
    setError('');
  };

  const uploadAll = async () => {
    if (!items.length || uploading) return;
    const queue = items;
    const uploadedIds = [];
    const done = new Set();
    const failed = new Map();

    setUploading(true);
    setProgress(0);
    setCurrent(0);
    setTotal(queue.length);
    setIssues([]);
    setError('');
    setSuccess('');
    setItems((prev) => prev.map((i) => (i.error ? { ...i, error: undefined } : i)));

    // One photo at a time: a failed file never stops the others.
    for (let i = 0; i < queue.length; i += 1) {
      setCurrent(i + 1);
      try {
        const added = await onUpload([queue[i].file], (pct) =>
          setProgress(Math.round(((i + pct / 100) / queue.length) * 100))
        );
        added.forEach((p) => p.id && uploadedIds.push(p.id));
        done.add(queue[i].id);
      } catch (err) {
        failed.set(queue[i].id, err.message || 'Upload failed');
      }
      setProgress(Math.round(((i + 1) / queue.length) * 100));
    }

    const target = fixedAlbum || albums.find((a) => a.id === albumId);
    let assignError = '';
    if (uploadedIds.length && target && target.id !== GENERAL_ALBUM_ID) {
      try {
        onAssign?.(uploadedIds, target.id);
      } catch (err) {
        assignError = err.message;
      }
    }

    queue.filter((i) => done.has(i.id)).forEach((i) => freeUrl(i.url));
    setItems((prev) =>
      prev.filter((i) => !done.has(i.id)).map((i) => (failed.has(i.id) ? { ...i, error: failed.get(i.id) } : i))
    );

    if (done.size) {
      const where = target && target.id !== GENERAL_ALBUM_ID ? ` to “${target.name}”` : '';
      setSuccess(`${pluralize(done.size, 'photo')} uploaded successfully${where}.`);
    }
    if (failed.size) {
      setError(
        `${pluralize(failed.size, 'photo')} could not be uploaded (${[...failed.values()][0]}). ` +
          'They are still in the list — press Upload all to try again.'
      );
    } else if (assignError) {
      setError(`Photos were uploaded, but could not be added to the album. ${assignError}`);
    }
    setUploading(false);
  };

  const totalBytes = items.reduce((sum, i) => sum + i.file.size, 0);

  return (
    <div className="bulk">
      {fixedAlbum ? (
        <p className="bulk__target">
          Photos will be added to <strong>{fixedAlbum.name}</strong>.
        </p>
      ) : (
        albums.length > 0 && (
          <Input
            as="select"
            label="Add to album"
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
            disabled={uploading}
          >
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Input>
        )
      )}

      <div
        className={`dropzone dropzone--compact${drag ? ' is-dragging' : ''}${uploading ? ' is-uploading' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Select photos for bulk upload"
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) =>
          (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), !uploading && inputRef.current?.click())
        }
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <span className="dropzone__icon">
          <Icon name="upload" size={24} />
        </span>
        <strong>Select multiple photos or drag & drop them here</strong>
        <small>
          JPG, PNG, WEBP or GIF — max {MAX_UPLOAD_MB} MB each, up to {MAX_BULK_FILES} photos
        </small>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = ''; // allows choosing the same file again
          }}
        />
      </div>

      {items.length > 0 && (
        <>
          <div className="bulk__summary">
            <span>
              <strong>{pluralize(items.length, 'photo')}</strong> selected · {formatBytes(totalBytes)}
            </span>
            <Button size="sm" variant="ghost" onClick={clearAll} disabled={uploading}>
              Clear all
            </Button>
          </div>

          <ul className="bulk__grid">
            {items.map((item) => (
              <li key={item.id} className={`bulk__item${item.error ? ' is-error' : ''}`} title={item.error || item.file.name}>
                <img src={item.url} alt={item.file.name} />
                <button
                  type="button"
                  className="bulk__remove"
                  onClick={() => removeItem(item.id)}
                  disabled={uploading}
                  aria-label={`Remove ${item.file.name}`}
                >
                  <Icon name="close" size={12} />
                </button>
                <span className="bulk__name">{item.error ? 'Failed' : item.file.name}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {uploading && (
        <div className="bulk__progress" role="status">
          <span className="bulk__bar">
            <span style={{ width: `${progress}%` }} />
          </span>
          <span className="bulk__progress-text">
            Uploading {current} of {total} · {progress}%
          </span>
        </div>
      )}

      <div className="bulk__actions">
        <Button onClick={uploadAll} disabled={!items.length || uploading}>
          {uploading ? <Spinner size={14} /> : <Icon name="upload" size={14} />}
          {uploading ? 'Uploading…' : `Upload all${items.length ? ` (${items.length})` : ''}`}
        </Button>
      </div>

      {issues.length > 0 && (
        <Alert type="error" onClose={() => setIssues([])}>
          <strong>{issues.length === 1 ? '1 file was not added' : `${issues.length} files were not added`}</strong>
          <ul className="bulk__issues">
            {issues.slice(0, MAX_ISSUES_SHOWN).map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
            {issues.length > MAX_ISSUES_SHOWN && <li>…and {issues.length - MAX_ISSUES_SHOWN} more</li>}
          </ul>
        </Alert>
      )}
      {error && (
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert type="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}
    </div>
  );
}
