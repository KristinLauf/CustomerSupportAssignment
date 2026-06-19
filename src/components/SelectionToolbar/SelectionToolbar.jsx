import { useState, useCallback } from 'react'
import PropTypes from 'prop-types'
import { useSelectionContext } from '../../hooks/useSelection.jsx'
import useBulkOperation from '../../hooks/useBulkOperation.js'
import useRollback from '../../hooks/useRollback.js'
import { bulkArchive, bulkAssign, bulkDelete, fetchTickets } from '../../services/api.js'
import Button from '../ui/Button.jsx'
import AssignPicker from '../BulkActions/AssignPicker.jsx'
import DeleteConfirmDialog from '../BulkActions/DeleteConfirmDialog.jsx'
import './SelectionToolbar.css'

export default function SelectionToolbar({
  tickets,
  totalCount,
  updateTickets,
  refreshTickets,
  opState,
  filters,
  sortBy,
  sortDir,
}) {
  const {
    selectedIds, selectAllMatching, selectedCount,
    activateSelectAll, clearAll, setIds,
  } = useSelectionContext()

  const { execute, isProcessing } = useBulkOperation()
  const rollback = useRollback()

  const [showAssignPicker, setShowAssignPicker] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const displayCount = selectAllMatching ? totalCount : selectedCount
  const visibleIds = tickets.map(t => t.id)
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.has(id))

  const getTargetIds = useCallback(async () => {
    if (!selectAllMatching) {
      return [...selectedIds]
    }
    let allIds = []
    let page = 1
    let hasMore = true
    while (hasMore) {
      const res = await fetchTickets({ page, pageSize: 100, filters, sortBy, sortDir })
      allIds.push(...res.tickets.map(t => t.id))
      hasMore = page < res.totalPages
      page++
    }
    return allIds
  }, [selectAllMatching, selectedIds, filters, sortBy, sortDir])

  const handleArchive = useCallback(async () => {
    const ids = await getTargetIds()
    opState.startOperation(ids)

    const response = await execute(ids, bulkArchive, {
      onProgress: opState.updateProgress,
    })

    if (response) {
      opState.completeOperation(response)
      const successIds = response.results
        ?.filter(r => r.status === 'success')
        .map(r => r.ticketId) || []
      if (successIds.length > 0) {
        updateTickets(prev => prev.map(t =>
          successIds.includes(t.id) ? { ...t, status: 'archived' } : t
        ))
      }
      if (response.summary?.failed === 0) clearAll()
      else {
        const failedIds = response.results?.filter(r => r.status === 'failed').map(r => r.ticketId) || []
        setIds(failedIds)
      }
    } else {
      opState.completeOperation(null)
    }
  }, [getTargetIds, execute, updateTickets, clearAll, setIds, opState])

  const handleAssign = useCallback(async (assigneeId) => {
    setShowAssignPicker(false)
    const ids = await getTargetIds()
    opState.startOperation(ids)

    const response = await execute(ids, (batch) => bulkAssign(batch, assigneeId), {
      onProgress: opState.updateProgress,
    })

    if (response) {
      opState.completeOperation(response)
      const successIds = response.results
        ?.filter(r => r.status === 'success')
        .map(r => r.ticketId) || []
      if (successIds.length > 0) {
        updateTickets(prev => prev.map(t =>
          successIds.includes(t.id) ? { ...t, assigneeId } : t
        ))
      }
      if (response.summary?.failed === 0) clearAll()
      else {
        const failedIds = response.results?.filter(r => r.status === 'failed').map(r => r.ticketId) || []
        setIds(failedIds)
      }
    } else {
      opState.completeOperation(null)
    }
  }, [getTargetIds, execute, updateTickets, clearAll, setIds, opState])

  const handleDeleteConfirm = useCallback(async () => {
    setShowDeleteConfirm(false)
    const ids = await getTargetIds()
    opState.startOperation(ids)

    const response = await execute(ids, bulkDelete, {
      onProgress: opState.updateProgress,
    })

    if (response) {
      opState.completeOperation(response)
      const successIds = response.results
        ?.filter(r => r.status === 'success')
        .map(r => r.ticketId) || []
      if (successIds.length > 0) {
        updateTickets(prev => prev.filter(t => !successIds.includes(t.id)))
      }
      if (response.rollbackToken) {
        rollback.startCountdown(response.rollbackToken, response.rollbackExpiresAt)
        opState.setRollbackInfo({
          token: response.rollbackToken,
          count: successIds.length,
          rollbackHook: rollback,
        })
      }
      if (response.summary?.failed === 0) clearAll()
      else {
        const failedIds = response.results?.filter(r => r.status === 'failed').map(r => r.ticketId) || []
        setIds(failedIds)
      }
    } else {
      opState.completeOperation(null)
    }
  }, [getTargetIds, execute, updateTickets, clearAll, setIds, opState, rollback, refreshTickets])

  if (displayCount === 0 && !selectAllMatching) return null

  return (
    <>
      <div className="selection-toolbar" role="toolbar" aria-label="Bulk actions">
        <div className="selection-toolbar__info">
          <span className="selection-toolbar__count" aria-live="polite">
            {selectAllMatching ? totalCount : displayCount} selected
          </span>
          {allVisibleSelected && !selectAllMatching && totalCount > visibleIds.length && (
            <button
              className="selection-toolbar__select-all-link"
              onClick={activateSelectAll}
            >
              Select all {totalCount} matching
            </button>
          )}
        </div>
        <div className="selection-toolbar__actions">
          <Button
            variant="primary"
            size="sm"
            onClick={handleArchive}
            disabled={isProcessing}
            loading={isProcessing}
            aria-label={`Archive ${displayCount} tickets`}
          >
            Archive
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAssignPicker(true)}
            disabled={isProcessing}
            aria-label={`Assign ${displayCount} tickets`}
          >
            Assign to...
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isProcessing}
            aria-label={`Delete ${displayCount} tickets`}
          >
            Delete
          </Button>
          <button
            className="selection-toolbar__clear"
            onClick={clearAll}
            disabled={isProcessing}
            aria-label="Clear selection"
          >
            Clear
          </button>
        </div>
      </div>

      <AssignPicker
        open={showAssignPicker}
        onClose={() => setShowAssignPicker(false)}
        onAssign={handleAssign}
      />

      <DeleteConfirmDialog
        open={showDeleteConfirm}
        count={selectAllMatching ? totalCount : displayCount}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
      />
    </>
  )
}

SelectionToolbar.propTypes = {
  tickets: PropTypes.array.isRequired,
  totalCount: PropTypes.number.isRequired,
  updateTickets: PropTypes.func.isRequired,
  refreshTickets: PropTypes.func.isRequired,
  opState: PropTypes.shape({
    processingIds: PropTypes.instanceOf(Set).isRequired,
    results: PropTypes.object,
    rollbackInfo: PropTypes.object,
    batchProgress: PropTypes.object,
    startOperation: PropTypes.func.isRequired,
    updateProgress: PropTypes.func.isRequired,
    completeOperation: PropTypes.func.isRequired,
    setRollbackInfo: PropTypes.func.isRequired,
    dismissResults: PropTypes.func.isRequired,
    dismissRollback: PropTypes.func.isRequired,
  }).isRequired,
  filters: PropTypes.object.isRequired,
  sortBy: PropTypes.string.isRequired,
  sortDir: PropTypes.string.isRequired,
}
