import { useState, useRef, useCallback } from 'react'
import PropTypes from 'prop-types'
import Dialog from '../ui/Dialog.jsx'
import Button from '../ui/Button.jsx'
import useTeammates from '../../hooks/useTeammates.js'
import './AssignPicker.css'

export default function AssignPicker({ open, onClose, onAssign }) {
  const { teammates, loading } = useTeammates()
  const [selected, setSelected] = useState(null)
  const listRef = useRef(null)

  const handleKeyDown = useCallback((e, tmId, index) => {
    const items = listRef.current?.querySelectorAll('[role="option"]')
    if (!items) return

    let nextIndex = index
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        nextIndex = Math.min(index + 1, items.length - 1)
        items[nextIndex].focus()
        break
      case 'ArrowUp':
        e.preventDefault()
        nextIndex = Math.max(index - 1, 0)
        items[nextIndex].focus()
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        setSelected(tmId)
        break
      default:
        break
    }
  }, [])

  if (!open) return null

  return (
    <Dialog open={open} onClose={onClose} title="Assign to teammate">
      {loading ? (
        <div className="assign-picker__loading">
          <span className="spinner" aria-hidden="true" />
          <span>Loading teammates...</span>
        </div>
      ) : (
        <div className="assign-picker">
          <ul className="assign-picker__list" role="listbox" aria-label="Teammates" ref={listRef}>
            {teammates.map((tm, index) => (
              <li
                key={tm.id}
                role="option"
                aria-selected={selected === tm.id}
                tabIndex={0}
                className={`assign-picker__item ${selected === tm.id ? 'assign-picker__item--selected' : ''}`}
                onClick={() => setSelected(tm.id)}
                onKeyDown={(e) => handleKeyDown(e, tm.id, index)}
              >
                <div className="assign-picker__avatar" aria-hidden="true">
                  {tm.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="assign-picker__info">
                  <span className="assign-picker__name">{tm.name}</span>
                  <span className="assign-picker__email">{tm.email}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="assign-picker__actions">
            <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!selected}
              onClick={() => onAssign(selected)}
              aria-label={selected ? `Assign to selected teammate` : 'Select a teammate first'}
            >
              Assign
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  )
}

AssignPicker.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAssign: PropTypes.func.isRequired,
}
