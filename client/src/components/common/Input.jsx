import { forwardRef, useId } from 'react';
import './Input.css';

const Input = forwardRef(function Input({ label, error, hint, id, className = '', as: Control = 'input', children, ...rest }, ref) {
  const autoId = useId();
  const inputId = id || autoId;
  const messageId = `${inputId}-message`;

  return (
    <div className="field">
      {label && (
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <Control
        ref={ref}
        id={inputId}
        className={`field__input${error ? ' field__input--error' : ''} ${className}`.trim()}
        aria-invalid={!!error}
        aria-describedby={error || hint ? messageId : undefined}
        {...rest}
      >
        {children}
      </Control>
      {error ? (
        <span id={messageId} className="field__error">
          {error}
        </span>
      ) : (
        hint && (
          <span id={messageId} className="field__hint">
            {hint}
          </span>
        )
      )}
    </div>
  );
});

export default Input;
