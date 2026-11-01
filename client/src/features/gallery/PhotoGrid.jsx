import PhotoCard from './PhotoCard';
import { EmptyState, Spinner } from '@/components/common';
import './PhotoGrid.css';

export default function PhotoGrid({
  photos,
  loading,
  onOpen,
  emptyTitle = 'No photos yet',
  emptyText = 'Upload your first images to start building your gallery.',
  emptyAction,
}) {
  if (loading) {
    return (
      <div className="center-block">
        <Spinner size={28} label="Loading photos" />
      </div>
    );
  }
  if (!photos.length) {
    return <EmptyState icon="image" title={emptyTitle} text={emptyText} action={emptyAction} />;
  }
  return (
    <div className="photo-grid">
      {photos.map((p) => (
        <PhotoCard key={p.id} photo={p} onOpen={onOpen} />
      ))}
    </div>
  );
}
