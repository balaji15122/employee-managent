import { useEffect, useRef, useState } from 'react';

const STATUS_OPTIONS = ['All', 'Active', 'Inactive'];

function SearchFilterBar({
  search,
  status,
  viewMode,
  onSearchChange,
  onStatusChange,
  onViewModeChange,
}) {
  const [inputValue, setInputValue] = useState(search);
  const inputRef = useRef(null);

  useEffect(() => {
    setInputValue(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue !== search) {
        onSearchChange(inputValue);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, search, onSearchChange]);

  // Press "/" anywhere outside form inputs to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <div className="search-box">
          <span className="search-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <label htmlFor="employee-search" className="sr-only">
            Search employees
          </label>
          <input
            ref={inputRef}
            id="employee-search"
            type="text"
            className="search-input"
            placeholder="Search name, email, department, role..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          {inputValue ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => {
                setInputValue('');
                onSearchChange('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              &times;
            </button>
          ) : (
            <span className="search-kbd" aria-hidden="true">
              /
            </span>
          )}
        </div>

        <div className="segmented" role="group" aria-label="Filter by status">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`segmented-btn ${status === option ? 'segmented-btn--active' : ''}`}
              onClick={() => onStatusChange(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-right">
        <div className="view-toggle" role="group" aria-label="Switch layout view">
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'table' ? 'view-toggle-btn--active' : ''}`}
            onClick={() => onViewModeChange('table')}
            aria-pressed={viewMode === 'table'}
          >
            Table
          </button>
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'grid' ? 'view-toggle-btn--active' : ''}`}
            onClick={() => onViewModeChange('grid')}
            aria-pressed={viewMode === 'grid'}
          >
            Grid
          </button>
        </div>
      </div>
    </div>
  );
}

export default SearchFilterBar;
