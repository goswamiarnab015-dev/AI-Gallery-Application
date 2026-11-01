import './Tooltip.css';

export default function Tooltip({ text, children }) {
  return (
    <span className="tooltip">
      {children}
      <span className="tooltip__tip" role="tooltip">
        {text}
      </span>
    </span>
  );
}
