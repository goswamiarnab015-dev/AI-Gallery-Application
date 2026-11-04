import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Button, Icon } from '@/components/common';
import PhotoGrid from '@/features/gallery/PhotoGrid';
import PhotoModal from '@/features/gallery/PhotoModal';
import UploadPanel from '@/features/gallery/UploadPanel';
import usePhotos from '@/features/gallery/usePhotos';
import useAlbums from '@/features/albums/useAlbums';
import PhotoAlbumControl from '@/features/albums/PhotoAlbumControl';
import AISearchBar from '@/features/ai-search/AISearchBar';
import useAISearch from '@/features/ai-search/useAISearch';
import { topTags } from '@/utils/formatters';
import './Gallery.css';

const SIZE_KEY = 'gallery-tile-size';
const SIZES = [
  { id: 'sm', label: 'S', name: 'Small' },
  { id: 'md', label: 'M', name: 'Medium' },
  { id: 'lg', label: 'L', name: 'Large' },
];

const readSize = () => {
  try {
    const saved = localStorage.getItem(SIZE_KEY);
    return SIZES.some((s) => s.id === saved) ? saved : 'md';
  } catch {
    return 'md';
  }
};

export default function Gallery() {
  const [params] = useSearchParams();
  const { photos, loading, error, refresh, upload, remove, toggleFavorite } = usePhotos();
  const { albums, albumIdOf, assignPhotos } = useAlbums(photos);
  const { query, setQuery, results, loading: searching, error: searchError } = useAISearch();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [size, setSize] = useState(readSize);
  const searchRef = useRef(null);

  const changeSize = (id) => {
    setSize(id);
    try {
      localStorage.setItem(SIZE_KEY, id);
    } catch {
      /* the choice just won't be remembered */
    }
  };

  // /gallery?view=search focuses the AI search field.
  useEffect(() => {
    if (params.get('view') === 'search') searchRef.current?.focus();
  }, [params]);

  const suggestions = useMemo(() => topTags(photos, 6).map(([t]) => t), [photos]);

  const visible = useMemo(() => {
    const base = results ?? photos;
    return filter === 'fav' ? base.filter((p) => p.favorite) : base;
  }, [results, photos, filter]);

  const handleDelete = async (id) => {
    await remove(id);
    setSelected(null);
  };
  const handleFav = async (id) => {
    const updated = await toggleFavorite(id);
    setSelected((s) => (s ? { ...s, ...updated } : s));
  };

  const countLabel = results
    ? `${visible.length} AI match${visible.length === 1 ? '' : 'es'} for “${query}”`
    : `${visible.length} photo${visible.length === 1 ? '' : 's'}`;

  let emptyTitle = 'No photos yet';
  let emptyText = 'Upload your first images to start building your gallery.';
  if (results) {
    emptyTitle = 'No matches found';
    emptyText = 'Try describing the photo differently.';
  } else if (filter === 'fav') {
    emptyTitle = 'No favourites yet';
    emptyText = 'Open a photo and add it to your favourites to see it here.';
  }

  return (
    <div className="container page">
      <PageHeader
        title="Gallery"
        subtitle="Browse, search and manage every image in your collection."
        actions={
          <Button onClick={() => setShowUpload((s) => !s)}>
            <Icon name={showUpload ? 'close' : 'upload'} size={14} /> {showUpload ? 'Close' : 'Upload'}
          </Button>
        }
      />

      {showUpload && (
        <div className="gallery-upload">
          <UploadPanel upload={upload} albums={albums} onAssign={assignPhotos} />
        </div>
      )}

      <AISearchBar
        ref={searchRef}
        value={query}
        onChange={setQuery}
        loading={searching}
        suggestions={suggestions}
      />

      {(error || searchError) && (
        <div className="gallery-alert">
          <Alert
            type="error"
            action={
              error && (
                <Button size="sm" variant="outline" onClick={refresh}>
                  Retry
                </Button>
              )
            }
          >
            {error ? `Could not load your photos. ${error}` : `AI search failed. ${searchError}`}
          </Alert>
        </div>
      )}

      <div className="gallery-toolbar">
        <span className="gallery-toolbar__count">{loading ? 'Loading…' : countLabel}</span>
        <div className="gallery-toolbar__controls">
          <div className="gallery-toolbar__filters" role="group" aria-label="Filter photos">
            <Button size="sm" variant={filter === 'all' ? 'primary' : 'outline'} onClick={() => setFilter('all')}>
              All
            </Button>
            <Button size="sm" variant={filter === 'fav' ? 'primary' : 'outline'} onClick={() => setFilter('fav')}>
              Favourites
            </Button>
          </div>
          <div className="gallery-toolbar__sizes" role="group" aria-label="Photo size">
            {SIZES.map((s) => (
              <Button
                key={s.id}
                size="sm"
                variant={size === s.id ? 'primary' : 'outline'}
                aria-pressed={size === s.id}
                aria-label={`${s.name} photos`}
                title={`${s.name} photos`}
                onClick={() => changeSize(s.id)}
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <PhotoGrid
        photos={visible}
        loading={loading}
        onOpen={setSelected}
        size={size}
        emptyTitle={emptyTitle}
        emptyText={emptyText}
        emptyAction={
          !results &&
          filter === 'all' &&
          !error && (
            <Button size="sm" onClick={() => setShowUpload(true)}>
              <Icon name="upload" size={14} /> Upload photos
            </Button>
          )
        }
      />

      <PhotoModal
        photo={selected}
        onClose={() => setSelected(null)}
        onDelete={handleDelete}
        onFavorite={handleFav}
        extra={
          selected && (
            <PhotoAlbumControl
              albums={albums}
              value={albumIdOf(selected.id)}
              onChange={(albumId) => assignPhotos([selected.id], albumId)}
            />
          )
        }
      />
    </div>
  );
}