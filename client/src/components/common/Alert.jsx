import Icon from './Icon';
import './Alert.css';

/** Inline message. type: error | success | info */
export default function Alert({ type = 'info', children, action, onClose }) {
  const icon = type === 'success' ? 'check' : 'alert';
  return (
    <div className={`alert alert--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon name={icon} size={16} className="alert__icon" />
      <div className="alert__text">{children}</div>
      {action && <div className="alert__action">{action}</div>}
      {onClose && (
        <button type="button" className="alert__close" onClick={onClose} aria-label="Dismiss message">
          <Icon name="close" size={14} />
        </button>
      )}
    </div>
  );
}
