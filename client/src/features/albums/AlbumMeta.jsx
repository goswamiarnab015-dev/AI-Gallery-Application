import { Icon } from '@/components/common';
import { formatDate } from '@/utils/formatters';

/** Location and date of a tour (renders nothing for other albums). */
export default function AlbumMeta({ album }) {
  if (album.kind !== 'tour' || (!album.location && !album.date)) return null;
  return (
    <span className="album-meta">
      {album.location && (
        <span>
          <Icon name="pin" size={13} />
          {album.location}
        </span>
      )}
      {album.date && (
        <span>
          <Icon name="calendar" size={13} />
          {formatDate(`${album.date}T00:00:00`)}
        </span>
      )}
    </span>
  );
}
