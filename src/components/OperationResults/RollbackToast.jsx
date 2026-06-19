import { useCallback } from 'react'
import PropTypes from 'prop-types'
import Toast from '../ui/Toast.jsx'

export default function RollbackToast({ rollbackInfo, refreshTickets, onClose }) {
  if (!rollbackInfo) return null

  const { count, rollbackHook } = rollbackInfo

  const handleUndo = useCallback(async () => {
    const result = await rollbackHook.performRollback()
    if (result?.restored?.length > 0) {
      refreshTickets()
    }
    onClose()
  }, [rollbackHook, refreshTickets, onClose])

  return (
    <div className="rollback-toast-container" role="status" aria-live="polite">
      <Toast
        message={`Deleted ${count} ticket${count !== 1 ? 's' : ''}. ${rollbackHook.timeRemaining}s to undo.`}
        action={handleUndo}
        actionLabel={rollbackHook.isRollingBack ? 'Undoing...' : 'Undo'}
        onClose={() => { rollbackHook.dismiss(); onClose() }}
        duration={null}
        variant="warning"
      />
    </div>
  )
}

RollbackToast.propTypes = {
  rollbackInfo: PropTypes.shape({
    count: PropTypes.number.isRequired,
    rollbackHook: PropTypes.shape({
      timeRemaining: PropTypes.number.isRequired,
      isRollingBack: PropTypes.bool.isRequired,
      performRollback: PropTypes.func.isRequired,
      dismiss: PropTypes.func.isRequired,
    }).isRequired,
  }),
  refreshTickets: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}
