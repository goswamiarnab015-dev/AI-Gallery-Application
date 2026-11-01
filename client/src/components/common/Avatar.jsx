import './Avatar.css';

const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || '?';

/** Shows the user's profile picture, or their initials when none is set. */
export default function Avatar({ user, src, size = 40 }) {
  const image = src || user?.avatar;
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>
      {image ? <img src={image} alt={user?.name ? `${user.name}'s profile picture` : 'Profile picture'} /> : initialsOf(user?.name)}
    </span>
  );
}
