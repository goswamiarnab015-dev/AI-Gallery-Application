import { forwardRef } from 'react';
import { Icon, Spinner } from '@/components/common';
import './AISearchBar.css';

/**
 * Natural-language search input.
 * `suggestions` should come from real data (e.g. the user's most used tags).
 */
const AISearchBar = forwardRef(function AISearchBar({ value, onChange, loading, suggestions = [] }, ref) {
  return (
    <div className="ai-search">
      <div className="ai-search__bar">
        <span className="ai-search__badge">
          <Icon name="spark" size={16} /> AI
        </span>
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Describe what you're looking for — e.g. 'beach at sunset'"
          aria-label="AI search"
        />
        {value && !loading && (
          <button type="button" className="ai-search__clear" onClick={() => onChange('')} aria-label="Clear search">
            <Icon name="close" size={16} />
          </button>
        )}
        {loading ? <Spinner size={16} /> : <Icon name="search" className="ai-search__icon" />}
      </div>
      {suggestions.length > 0 && (
        <div className="ai-search__chips">
          <span className="ai-search__chips-label">Your tags:</span>
          {suggestions.map((s) => (
            <button type="button" key={s} onClick={() => onChange(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

export default AISearchBar;
