import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Button, EmptyState, Icon } from '@/components/common';
import usePhotos from '@/features/gallery/usePhotos';
import PhotoGrid from '@/features/gallery/PhotoGrid';
import PhotoModal from '@/features/gallery/PhotoModal';
import BulkUpload from '@/features/gallery/BulkUpload';
import useAlbums from '@/features/albums/useAlbums';
import AlbumMeta from '@/features/albums/AlbumMeta';
import AlbumFormModal from '@/features/albums/AlbumFormModal';
import AddPhotosModal from '@/features/albums/AddPhotosModal';
import DeleteAlbumDialog from '@/features/albums/DeleteAlbumDialog';
import PhotoAlbumControl from '@/features/albums/PhotoAlbumControl';
import { GENERAL_ALBUM_ID } from '@/utils/constants';
import { pluralize } from '@/utils/formatters';
import './Albums.css';

const BACK = {
  college: { to: '/albums/college', label: 'College photos' },
  tour: { to: '/albums/tours', label: 'Tour photos' },
  standard: { to: '/albums', label: 'Albums' },
};

export default function AlbumDetail() {
  const { albumId } = useParams();
  const navigate = useNavigate();
  const { photos, loading, error, refresh, upload, remove, toggleFavorite } = usePhotos();
  const { albums, albumIdOf, updateAlbum, deleteAlbum, assignPhotos } = useAlbums(photos);

  const [selected, setSelected] = useState(null);
  const [dialog, setDialog] = useState(null); // 'edit' | 'delete' | 'add'
  const [showUpload, setShowUpload] = useState(false);
  const [notice, setNotice] = useState('');

  const album = albums.find((a) => a.id === albumId);

  if (!album) {
    return (
      <div className="container page">
        <EmptyState
          icon="folder"
          title="Album not found"
          text="This album may have been deleted."
          action={
            <Button as={Link} to="/albums" size="sm">
              <Icon name="back" size={14} /> Back to albums
            </Button>
          }
        />
      </div>
    );
  }

  const back = BACK[album.kind] || BACK.standard;
  const noun = album.kind === 'tour' ? 'tour' : 'album';
  const closeDialog = () => setDialog(null);

  const nameOf = (id) => albums.find((a) => a.id === id)?.name;
  const handleMove = (photoId, toAlbumId) => {
    assignPhotos([photoId], toAlbumId);
    setSelected(null);
    setNotice(`Photo moved to “${nameOf(toAlbumId)}”.`);
  };
  const handleDeletePhoto = async (id) => {
    await remove(id);
    setSelected(null);
  };
  const handleFav = async (id) => {
    const updated = await toggleFavorite(id);
    setSelected((s) => (s ? { ...s, ...updated } : s));
  };

  return (
    <div className="container page">
      <Link to={back.to} className="album-back">
        <Icon name="back" size={14} /> {back.label}
      </Link>

      <PageHeader
        title={album.name}
        subtitle={
          (album.description || album.kind === 'tour') && (
            <>
              {album.description && <span className="album-description">{album.description}</span>}
              <AlbumMeta album={album} />
            </>
          )
        }
        actions={
          <>
            <Button onClick={() => setDialog('add')}>
              <Icon name="plus" size={14} /> Add photos
            </Button>
            <Button variant="outline" onClick={() => setShowUpload((s) => !s)}>
              <Icon name={showUpload ? 'close' : 'upload'} size={14} /> {showUpload ? 'Close' : 'Upload'}
            </Button>
            {!album.locked && (
              <>
                <Button variant="outline" onClick={() => setDialog('edit')}>
                  <Icon name="edit" size={14} /> Edit
                </Button>
                <Button variant="danger" onClick={() => setDialog('delete')}>
                  <Icon name="trash" size={14} /> Delete
                </Button>
              </>
            )}
          </>
        }
      />

      {showUpload && (
        <div className="album-upload">
          <BulkUpload fixedAlbum={album} onUpload={upload} onAssign={assignPhotos} />
        </div>
      )}

      {notice && (
        <div className="album-alert">
          <Alert type="success" onClose={() => setNotice('')}>
            {notice}
          </Alert>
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
            Could not load your photos. {error}
          </Alert>
        </div>
      )}

      <div className="album-toolbar">
        <span className="album-toolbar__count">{loading ? 'Loading…' : pluralize(album.count, 'photo')}</span>
      </div>

      <PhotoGrid
        photos={album.photos}
        loading={loading}
        onOpen={setSelected}
        emptyTitle={`This ${noun} is empty`}
        emptyText="Add photos you have already uploaded, or upload new ones."
        emptyAction={
          !error && (
            <Button size="sm" onClick={() => setDialog('add')}>
              <Icon name="plus" size={14} /> Add photos
            </Button>
          )
        }
      />

      <PhotoModal
        photo={selected}
        onClose={() => setSelected(null)}
        onDelete={handleDeletePhoto}
        onFavorite={handleFav}
        extra={
          selected && (
            <PhotoAlbumControl
              albums={albums}
              value={albumIdOf(selected.id)}
              onChange={(toId) => handleMove(selected.id, toId)}
              onRemove={album.id !== GENERAL_ALBUM_ID ? () => handleMove(selected.id, GENERAL_ALBUM_ID) : undefined}
            />
          )
        }
      />

      {dialog === 'add' && (
        <AddPhotosModal
          album={album}
          photos={photos}
          albums={albums}
          albumIdOf={albumIdOf}
          onAdd={(ids) => {
            assignPhotos(ids, album.id);
            setNotice(`${pluralize(ids.length, 'photo')} added to “${album.name}”.`);
          }}
          onClose={closeDialog}
        />
      )}
      {dialog === 'edit' && (
        <AlbumFormModal
          mode="edit"
          kind={album.kind}
          album={album}
          onSubmit={(values) => {
            updateAlbum(album.id, values);
            setNotice('Changes saved.');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog === 'delete' && (
        <DeleteAlbumDialog
          album={album}
          onDelete={() => {
            deleteAlbum(album.id);
            navigate(back.to, {
              replace: true,
              state: { notice: `“${album.name}” was deleted. Its photos were moved to General.` },
            });
          }}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
