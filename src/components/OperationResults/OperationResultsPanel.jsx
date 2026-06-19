import { useState } from 'react'
import PropTypes from 'prop-types'
import Button from '../ui/Button.jsx'
import './OperationResultsPanel.css'

export default function OperationResultsPanel({ results, onClose, onRetry }) {
  const [expanded, setExpanded] = useState(false)

  if (!results?.results) return null

  const { summary } = results
  const hasFailures = summary?.failed > 0
  const allFailed = summary?.succeeded === 0 && summary?.failed > 0

  return (
    <div
      className={`operation-results ${allFailed ? 'operation-results--error' : hasFailures ? 'operation-results--warning' : 'operation-results--success'}`}
      role="status"
      aria-live="polite"
    >
      <div className="operation-results__header">
        <div className="operation-results__summary">
          {allFailed ? (
            <span>All {summary.total} items failed</span>
          ) : hasFailures ? (
            <span>{summary.succeeded} succeeded, {summary.failed} failed</span>
          ) : (
            <span>All {summary.total} items succeeded</span>
          )}
        </div>
        <div className="operation-results__actions">
          {hasFailures && onRetry && (
            <Button variant="ghost" size="sm" onClick={onRetry} aria-label={`Retry ${summary.failed} failed items`}>
              Retry failed ({summary.failed})
            </Button>
          )}
          <button
            className="operation-results__toggle"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? 'Hide details' : 'Show details'}
          </button>
          <button className="operation-results__close" onClick={onClose} aria-label="Dismiss results">
            &times;
          </button>
        </div>
      </div>

      {expanded && (
        <div className="operation-results__details">
          <ul className="operation-results__list" role="list">
            {results.results.map((r, i) => (
              <li key={i} className={`operation-results__item operation-results__item--${r.status}`}>
                <span className="operation-results__icon" aria-hidden="true">
                  {r.status === 'success' ? '✓' : '✗'}
                </span>
                <span className="operation-results__ticket-id">{r.ticketId}</span>
                <span className="sr-only">{r.status === 'success' ? 'succeeded' : 'failed'}</span>
                {r.error && (
                  <span className="operation-results__error">{r.error}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

OperationResultsPanel.propTypes = {
  results: PropTypes.shape({
    results: PropTypes.arrayOf(PropTypes.shape({
      ticketId: PropTypes.string.isRequired,
      status: PropTypes.oneOf(['success', 'failed']).isRequired,
      error: PropTypes.string,
    })).isRequired,
    summary: PropTypes.shape({
      total: PropTypes.number.isRequired,
      succeeded: PropTypes.number.isRequired,
      failed: PropTypes.number.isRequired,
    }).isRequired,
  }),
  onClose: PropTypes.func.isRequired,
  onRetry: PropTypes.func,
}
