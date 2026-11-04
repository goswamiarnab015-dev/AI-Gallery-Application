import PhotoCard from './PhotoCard';
import { EmptyState } from '@/components/common';
import './PhotoGrid.css';

const SKELETON_COUNT = 8;

/**
 * Responsive photo grid.
 * size: 'sm' | 'md' | 'lg'  – tile size (columns adjust to the screen automatically)
 */
export default function PhotoGrid({
  photos,
  loading,
  onOpen,
  size = 'md',
  emptyTitle = 'No photos yet',
  emptyText = 'Upload your first images to start building your gallery.',
  emptyAction,
}) {
  const className = `photo-grid photo-grid--${size}`;

  if (loading) {
    return (
      <div className={className} role="status" aria-busy="true" aria-label="Loading photos">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <div className="photo-skeleton" key={i} aria-hidden="true">
            <div className="photo-skeleton__media" />
            <div className="photo-skeleton__meta" />
          </div>
        ))}
      </div>
    );
  }

  if (!photos.length) {
    return <EmptyState icon="image" title={emptyTitle} text={emptyText} action={emptyAction} />;
  }

  return (
    <div className={className}>
      {photos.map((p) => (
        <PhotoCard key={p.id} photo={p} onOpen={onOpen} />
      ))}
    </div>
  );
}