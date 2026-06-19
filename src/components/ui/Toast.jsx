import { useEffect } from 'react'
import PropTypes from 'prop-types'
import './Toast.css'

export default function Toast({ message, action, actionLabel, onClose, duration = 30000, variant = 'info' }) {
  useEffect(() => {
    if (!duration) return
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  return (
    <div className={`toast toast--${variant}`} role="alert">
      <span className="toast__message">{message}</span>
      {action && actionLabel && (
        <button className="toast__action" onClick={action}>
          {actionLabel}
        </button>
      )}
      <button className="toast__close" onClick={onClose} aria-label="Dismiss notification">
        &times;
      </button>
    </div>
  )
}

Toast.propTypes = {
  message: PropTypes.string.isRequired,
  action: PropTypes.func,
  actionLabel: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  duration: PropTypes.number,
  variant: PropTypes.oneOf(['info', 'warning', 'success', 'error']),
}
