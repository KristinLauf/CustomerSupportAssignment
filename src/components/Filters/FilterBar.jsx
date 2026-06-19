import { useState, useCallback, useRef, useEffect } from 'react'
import PropTypes from 'prop-types'
import teammates from '../../mocks/teammates.js'
import { STATUSES, PRIORITIES } from '../../utils/helpers.js'
import './FilterBar.css'

export default function FilterBar({ filters, onFiltersChange }) {
  const [search, setSearch] = useState(filters.search || '')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const debounceRef = useRef(null)

  const handleSearchChange = useCallback((e) => {
    const val = e.target.value
    setSearch(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      onFiltersChange({ ...filters, search: val || undefined })
    }, 300)
  }, [filters, onFiltersChange])

  useEffect(() => {
    return () => clearTimeout(debounceRef.current)
  }, [])

  function toggleArrayFilter(key, value) {
    const current = filters[key] || []
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    onFiltersChange({ ...filters, [key]: next.length ? next : undefined })
  }

  function handleAssigneeChange(e) {
    const val = e.target.value || undefined
    onFiltersChange({ ...filters, assigneeId: val })
  }

  function clearAll() {
    setSearch('')
    onFiltersChange({})
  }

  const hasActiveFilters = filters.status?.length || filters.priority?.length ||
    filters.assigneeId || filters.search

  return (
    <div className="filter-bar" role="search" aria-label="Filter tickets">
      <div className="filter-bar__search">
        <input
          type="text"
          placeholder="Search tickets..."
          value={search}
          onChange={handleSearchChange}
          className="filter-bar__input"
          aria-label="Search tickets"
        />
      </div>

      <button
        className="filter-bar__toggle btn btn--ghost btn--sm"
        onClick={() => setDrawerOpen(!drawerOpen)}
        aria-expanded={drawerOpen}
        aria-label="Toggle filters"
      >
        Filters {hasActiveFilters ? '●' : ''}
      </button>

      <div className={`filter-bar__drawer ${drawerOpen ? 'filter-bar__drawer--open' : ''}`}>
        <div className="filter-bar__group">
          <label className="filter-bar__label">Status</label>
          <div className="filter-bar__chips" role="group" aria-label="Status filters">
            {STATUSES.filter(s => s !== 'archived').map(status => (
              <button
                key={status}
                className={`filter-chip ${(filters.status || []).includes(status) ? 'filter-chip--active' : ''}`}
                onClick={() => toggleArrayFilter('status', status)}
                aria-pressed={(filters.status || []).includes(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-bar__group">
          <label className="filter-bar__label">Priority</label>
          <div className="filter-bar__chips" role="group" aria-label="Priority filters">
            {PRIORITIES.map(priority => (
              <button
                key={priority}
                className={`filter-chip ${(filters.priority || []).includes(priority) ? 'filter-chip--active' : ''}`}
                onClick={() => toggleArrayFilter('priority', priority)}
                aria-pressed={(filters.priority || []).includes(priority)}
              >
                {priority}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-bar__group">
          <label className="filter-bar__label" htmlFor="assignee-filter">Assignee</label>
          <select
            id="assignee-filter"
            value={filters.assigneeId || ''}
            onChange={handleAssigneeChange}
            className="filter-bar__select"
          >
            <option value="">All</option>
            <option value="unassigned">Unassigned</option>
            {teammates.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button className="btn btn--ghost btn--sm" onClick={clearAll} aria-label="Clear all filters">
            Clear all filters
          </button>
        )}
      </div>
    </div>
  )
}

FilterBar.propTypes = {
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
}
