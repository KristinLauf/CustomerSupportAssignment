import { useRef } from 'react'
import PropTypes from 'prop-types'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import Checkbox from '../ui/Checkbox.jsx'
import TicketRow from './TicketRow.jsx'
import teammates from '../../mocks/teammates.js'
import './TicketTable.css'

const teammateMap = Object.fromEntries(teammates.map(t => [t.id, t.name]))
const ROW_HEIGHT_ESTIMATE = 45

export default function TicketTable({
  tickets,
  selectedIds,
  selectAllMatching,
  onToggleSelect,
  onSelectPage,
  onDeselectPage,
  processingIds,
  loading,
}) {
  const visibleIds = tickets.map(t => t.id)
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every(id =>
    selectedIds.has(id) || selectAllMatching
  )
  const someVisibleSelected = !allVisibleSelected && visibleIds.some(id =>
    selectedIds.has(id)
  )

  function handleHeaderCheckbox(checked) {
    if (checked) {
      onSelectPage?.(visibleIds)
    } else {
      onDeselectPage?.(visibleIds)
    }
  }

  const enrichedTickets = tickets.map(t => ({
    ...t,
    assigneeName: t.assigneeId ? teammateMap[t.assigneeId] || null : null,
  }))

  const tableRef = useRef(null)

  const virtualizer = useWindowVirtualizer({
    count: enrichedTickets.length,
    estimateSize: () => ROW_HEIGHT_ESTIMATE,
    overscan: 10,
  })

  const virtualItems = virtualizer.getVirtualItems()
  const totalSize = virtualizer.getTotalSize()
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0
  const paddingBottom = virtualItems.length > 0
    ? totalSize - virtualItems[virtualItems.length - 1].end
    : 0

  return (
    <div className="ticket-table-wrapper" ref={tableRef}>
      <table className="ticket-table" role="grid" aria-label="Support tickets">
        <thead>
          <tr>
            <th className="ticket-table__th--checkbox">
              <Checkbox
                checked={allVisibleSelected}
                indeterminate={someVisibleSelected}
                onChange={handleHeaderCheckbox}
                disabled={loading}
                aria-label={allVisibleSelected ? 'Deselect all visible tickets' : 'Select all visible tickets'}
              />
            </th>
            <th className="ticket-table__th--subject">Subject</th>
            <th className="ticket-table__th--status">Status</th>
            <th className="ticket-table__th--priority">Priority</th>
            <th className="ticket-table__th--assignee">Assignee</th>
            <th className="ticket-table__th--date">Created</th>
            <th className="ticket-table__th--customer">Customer</th>
          </tr>
        </thead>
        <tbody>
          {paddingTop > 0 && (
            <tr className="ticket-table__spacer" aria-hidden="true">
              <td colSpan={7} style={{ height: paddingTop }} />
            </tr>
          )}
          {virtualItems.map(vItem => {
            const ticket = enrichedTickets[vItem.index]
            return (
              <TicketRow
                key={ticket.id}
                ticket={ticket}
                isSelected={selectAllMatching || selectedIds.has(ticket.id)}
                onToggleSelect={onToggleSelect}
                isProcessing={processingIds?.has(ticket.id)}
                disabled={processingIds?.has(ticket.id)}
              />
            )
          })}
          {paddingBottom > 0 && (
            <tr className="ticket-table__spacer" aria-hidden="true">
              <td colSpan={7} style={{ height: paddingBottom }} />
            </tr>
          )}
        </tbody>
      </table>

      {/* Mobile card layout — not virtualized since it's for smaller datasets */}
      <div className="ticket-cards">
        {enrichedTickets.map(ticket => {
          const isSelected = selectAllMatching || selectedIds.has(ticket.id)
          const isProcessing = processingIds?.has(ticket.id)
          return (
            <div
              key={ticket.id}
              className={`ticket-card ${isSelected ? 'ticket-card--selected' : ''} ${isProcessing ? 'ticket-card--processing' : ''}`}
            >
              <div className="ticket-card__header">
                <Checkbox
                  checked={isSelected}
                  onChange={() => onToggleSelect?.(ticket.id)}
                  disabled={isProcessing}
                  aria-label={`Select ticket ${ticket.id}`}
                />
                <span className="ticket-card__id">{ticket.id}</span>
                <span className={`badge badge--${ticket.priority}`}>{ticket.priority}</span>
                <span className={`badge badge--${ticket.status}`}>{ticket.status}</span>
              </div>
              <div className="ticket-card__subject">{ticket.subject}</div>
              <div className="ticket-card__meta">
                <span>{ticket.assigneeName || 'Unassigned'}</span>
                <span>{ticket.customerName}</span>
              </div>
              {isProcessing && <div className="loading-overlay"><span className="spinner spinner--sm" aria-label="Processing" /></div>}
            </div>
          )
        })}
      </div>

      {tickets.length === 0 && !loading && (
        <div className="empty-state">
          <p>No tickets found</p>
          <p className="text-muted">Try adjusting your filters</p>
        </div>
      )}
    </div>
  )
}

TicketTable.propTypes = {
  tickets: PropTypes.array.isRequired,
  selectedIds: PropTypes.instanceOf(Set).isRequired,
  selectAllMatching: PropTypes.bool.isRequired,
  onToggleSelect: PropTypes.func.isRequired,
  onSelectPage: PropTypes.func.isRequired,
  onDeselectPage: PropTypes.func.isRequired,
  processingIds: PropTypes.instanceOf(Set).isRequired,
  loading: PropTypes.bool.isRequired,
}
