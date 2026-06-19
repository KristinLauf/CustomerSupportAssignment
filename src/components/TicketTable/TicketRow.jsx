import { memo } from 'react'
import PropTypes from 'prop-types'
import Checkbox from '../ui/Checkbox.jsx'
import { formatDate } from '../../utils/helpers.js'

function TicketRow({ ticket, isSelected, onToggleSelect, isProcessing, disabled }) {
  const rowClass = [
    'ticket-row',
    isSelected ? 'ticket-row--selected' : '',
    isProcessing ? 'ticket-row--processing' : '',
  ].filter(Boolean).join(' ')

  return (
    <tr className={rowClass} aria-selected={isSelected}>
      <td className="ticket-row__checkbox">
        <Checkbox
          checked={isSelected}
          onChange={() => onToggleSelect?.(ticket.id)}
          disabled={disabled || isProcessing}
          aria-label={`Select ticket ${ticket.id}`}
        />
      </td>
      <td className="ticket-row__subject">
        <span className="ticket-row__id">{ticket.id}</span>
        <span>{ticket.subject}</span>
      </td>
      <td className="ticket-row__status">
        <span className={`badge badge--${ticket.status}`}>{ticket.status}</span>
      </td>
      <td className="ticket-row__priority">
        <span className={`badge badge--${ticket.priority}`}>{ticket.priority}</span>
      </td>
      <td className="ticket-row__assignee">
        {ticket.assigneeName || <span className="text-muted">Unassigned</span>}
      </td>
      <td className="ticket-row__date">{formatDate(ticket.createdAt)}</td>
      <td className="ticket-row__customer">{ticket.customerName}</td>
      {isProcessing && <td className="ticket-row__loader"><span className="spinner spinner--sm" aria-label="Processing" /></td>}
    </tr>
  )
}

TicketRow.propTypes = {
  ticket: PropTypes.shape({
    id: PropTypes.string.isRequired,
    subject: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    priority: PropTypes.string.isRequired,
    assigneeName: PropTypes.string,
    assigneeId: PropTypes.string,
    customerName: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
  isSelected: PropTypes.bool.isRequired,
  onToggleSelect: PropTypes.func.isRequired,
  isProcessing: PropTypes.bool,
  disabled: PropTypes.bool,
}

export default memo(TicketRow)
