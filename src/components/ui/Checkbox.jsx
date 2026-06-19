import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import './Checkbox.css'

export default function Checkbox({ checked, indeterminate, onChange, disabled, label, className = '', ...props }) {
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = !!indeterminate
    }
  }, [indeterminate])

  return (
    <label className={`checkbox ${disabled ? 'checkbox--disabled' : ''} ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={e => onChange?.(e.target.checked)}
        disabled={disabled}
        {...props}
      />
      {label && <span className="checkbox__label">{label}</span>}
    </label>
  )
}

Checkbox.propTypes = {
  checked: PropTypes.bool.isRequired,
  indeterminate: PropTypes.bool,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  label: PropTypes.string,
  className: PropTypes.string,
}
