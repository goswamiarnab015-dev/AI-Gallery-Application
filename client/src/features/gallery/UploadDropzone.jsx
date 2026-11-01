import { useRef, useState } from 'react';
import { Alert, Icon } from '@/components/common';
import { validateFile } from '@/utils/validators';
import { MAX_UPLOAD_MB } from '@/utils/constants';
import './UploadDropzone.css';

export default function UploadDropzone({ onUpload }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handle = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length || uploading) return;
    const bad = files.map((f) => validateFile(f)).find(Boolean);
    if (bad) {
      setSuccess('');
      setError(bad);
      return;
    }
    setError('');
    setSuccess('');
    setUploading(true);
    try {
      await onUpload(files, setProgress);
      setSuccess(`${files.length} photo${files.length > 1 ? 's' : ''} uploaded successfully.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 400);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const open = () => !uploading && inputRef.current?.click();

  return (
    <div className="dropzone-wrap">
      <div
        className={`dropzone${drag ? ' is-dragging' : ''}${uploading ? ' is-uploading' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Upload photos"
        onClick={open}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files);
        }}
      >
        <span className="dropzone__icon">
          <Icon name="upload" size={24} />
        </span>
        <strong>{uploading ? `Uploading… ${progress}%` : 'Drag & drop images or click to browse'}</strong>
        <small>JPG, PNG, WEBP or GIF — max {MAX_UPLOAD_MB} MB each</small>
        {progress > 0 && <span className="dropzone__progress" style={{ width: `${progress}%` }} />}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => handle(e.target.files)}
        />
      </div>
      {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}
    </div>
  );
}
