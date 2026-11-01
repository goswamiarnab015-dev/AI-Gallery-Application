import './Spinner.css';

export default function Spinner({ size = 24, label }) {
  return (
    <div className="spinner" role="status" aria-label={label || 'Loading'}>
      <div className="spinner__bars" style={{ height: size }}>
        <span />
        <span />
        <span />
        <span />
      </div>
      {label && <span className="label">{label}</span>}
    </div>
  );
}
