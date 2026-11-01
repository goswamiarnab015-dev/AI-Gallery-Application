import Icon from './Icon';
import './EmptyState.css';

/** Clean placeholder shown when there is no real data to display. */
export default function EmptyState({ icon = 'image', title, text, action, compact = false }) {
  return (
    <div className={`empty${compact ? ' empty--compact' : ''}`}>
      <span className="empty__icon">
        <Icon name={icon} size={compact ? 20 : 24} />
      </span>
      {title && <strong className="empty__title">{title}</strong>}
      {text && <p className="empty__text">{text}</p>}
      {action && <div className="empty__action">{action}</div>}
    </div>
  );
}
