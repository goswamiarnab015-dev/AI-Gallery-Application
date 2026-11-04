import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Button, EmptyState, Icon } from '@/components/common';
import usePhotos from '@/features/gallery/usePhotos';
import useAlbums from '@/features/albums/useAlbums';
import AlbumCard from '@/features/albums/AlbumCard';
import AlbumTabs from '@/features/albums/AlbumTabs';
import AlbumFormModal from '@/features/albums/AlbumFormModal';
import DeleteAlbumDialog from '@/features/albums/DeleteAlbumDialog';
import './Albums.css';

// One page, three views: every album, college albums only, tour albums only.
const SCOPES = {
  all: {
    title: 'Albums',
    subtitle: 'Organise your photos into albums.',
    show: () => true,
    createKind: 'standard',
    createLabel: 'New album',
    emptyTitle: 'No albums yet',
    emptyText: 'Create an album to start organising your photos.',
  },
  college: {
    title: 'College photos',
    subtitle: 'Classroom, campus, farewell, fresher’s party, cultural events and seminars — kept apart from your personal photos.',
    show: (a) => a.kind === 'college',
    createKind: 'college',
    createLabel: 'New college album',
    emptyTitle: 'No college albums yet',
    emptyText: 'Create an album for a college event and add its photos.',
  },
  tour: {
    title: 'Tour photos',
    subtitle: 'Photos from college trips, educational tours, vacations and group outings.',
    show: (a) => a.kind === 'tour',
    createKind: 'tour',
    createLabel: 'New tour',
    emptyTitle: 'No tours yet',
    emptyText: 'Create a tour with a name, location and date, then add its photos.',
  },
};

export default function Albums({ scope = 'all' }) {
  const cfg = SCOPES[scope];
  const location = useLocation();
  const navigate = useNavigate();
  const { photos, loading, error, refresh } = usePhotos();
  const { albums, createAlbum, updateAlbum, deleteAlbum, syncError } = useAlbums(photos);

  const [dialog, setDialog] = useState(null); // { type: 'create' | 'edit' | 'delete', album? }
  const [notice, setNotice] = useState(location.state?.notice || '');

  // Show a message passed from another page (e.g. after deleting an album) only once.
  useEffect(() => {
    if (location.state?.notice) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  const closeDialog = () => setDialog(null);
  const visible = albums.filter(cfg.show);
  const create = () => setDialog({ type: 'create' });

  const handleCreate = (values) => {
    const created = createAlbum(values);
    setNotice(`“${created.name}” was created.`);
  };
  const handleEdit = (values) => {
    updateAlbum(dialog.album.id, values);
    setNotice('Changes saved.');
  };
  const handleDelete = (album) => {
    deleteAlbum(album.id);
    setNotice(`“${album.name}” was deleted. Its photos were moved to General.`);
    closeDialog();
  };

  return (
    <div className="container page">
      <PageHeader
        title={cfg.title}
        subtitle={cfg.subtitle}
        actions={
          <Button onClick={create}>
            <Icon name="plus" size={14} /> {cfg.createLabel}
          </Button>
        }
      />

      <AlbumTabs />

      {notice && (
        <div className="album-alert">
          <Alert type="success" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        </div>
      )}

      {syncError && (
        <div className="album-alert">
          <Alert type="error">{syncError}</Alert>
        </div>
      )}

      {error && (
        <div className="album-alert">
          <Alert
            type="error"
            action={
              <Button size="sm" variant="outline" onClick={refresh}>
                Retry
              </Button>
            }
          >
            Could not load your photos, so album counts and covers are unavailable. {error}
          </Alert>
        </div>
      )}

      {visible.length ? (
        <div className="album-grid">
          {visible.map((a) => (
            <AlbumCard
              key={a.id}
              album={a}
              loading={loading}
              onEdit={() => setDialog({ type: 'edit', album: a })}
              onDelete={() => setDialog({ type: 'delete', album: a })}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon="folder"
          title={cfg.emptyTitle}
          text={cfg.emptyText}
          action={
            <Button size="sm" onClick={create}>
              <Icon name="plus" size={14} /> {cfg.createLabel}
            </Button>
          }
        />
      )}

      {dialog?.type === 'create' && (
        <AlbumFormModal mode="create" kind={cfg.createKind} onSubmit={handleCreate} onClose={closeDialog} />
      )}
      {dialog?.type === 'edit' && (
        <AlbumFormModal
          mode="edit"
          kind={dialog.album.kind}
          album={dialog.album}
          onSubmit={handleEdit}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteAlbumDialog album={dialog.album} onDelete={handleDelete} onClose={closeDialog} />
      )}
    </div>
  );
}