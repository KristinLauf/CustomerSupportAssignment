import PropTypes from 'prop-types'
import './SortControls.css'

export default function SortControls({ sortBy, sortDir, onSort }) {
  const columns = [
    { key: 'createdAt', label: 'Created' },
    { key: 'priority', label: 'Priority' },
    { key: 'status', label: 'Status' },
  ]

  return (
    <div className="sort-controls" role="group" aria-label="Sort tickets">
      <span className="sort-controls__label">Sort by:</span>
      {columns.map(col => {
        const isActive = sortBy === col.key
        return (
          <button
            key={col.key}
            className={`sort-btn ${isActive ? 'sort-btn--active' : ''}`}
            onClick={() => onSort(col.key)}
            aria-pressed={isActive}
            aria-label={`Sort by ${col.label}${isActive ? `, currently ${sortDir === 'asc' ? 'ascending' : 'descending'}` : ''}`}
          >
            {col.label}
            {isActive && (
              <span className="sort-btn__arrow" aria-hidden="true">
                {sortDir === 'asc' ? ' ↑' : ' ↓'}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

SortControls.propTypes = {
  sortBy: PropTypes.string.isRequired,
  sortDir: PropTypes.oneOf(['asc', 'desc']).isRequired,
  onSort: PropTypes.func.isRequired,
}
