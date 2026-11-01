import { useState } from 'react';
import { Button, Icon } from '@/components/common';
import UploadDropzone from './UploadDropzone';
import BulkUpload from './BulkUpload';
import './UploadPanel.css';

/**
 * Upload area: the existing quick upload plus the new bulk upload.
 * Both stay mounted, so a half-built bulk selection is not lost when switching tabs.
 */
export default function UploadPanel({ upload, albums, onAssign }) {
  const [mode, setMode] = useState('quick');

  return (
    <div className="upload-panel">
      <div className="upload-panel__tabs" role="group" aria-label="Upload mode">
        <Button size="sm" variant={mode === 'quick' ? 'primary' : 'outline'} aria-pressed={mode === 'quick'} onClick={() => setMode('quick')}>
          <Icon name="upload" size={14} /> Quick upload
        </Button>
        <Button size="sm" variant={mode === 'bulk' ? 'primary' : 'outline'} aria-pressed={mode === 'bulk'} onClick={() => setMode('bulk')}>
          <Icon name="grid" size={14} /> Bulk upload
        </Button>
      </div>

      <div hidden={mode !== 'quick'}>
        <UploadDropzone onUpload={upload} />
      </div>
      <div hidden={mode !== 'bulk'}>
        <BulkUpload onUpload={upload} onAssign={onAssign} albums={albums} />
      </div>
    </div>
  );
}
