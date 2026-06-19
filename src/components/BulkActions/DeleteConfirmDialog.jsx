import PropTypes from 'prop-types'
import Dialog from '../ui/Dialog.jsx'
import Button from '../ui/Button.jsx'
import './DeleteConfirmDialog.css'

export default function DeleteConfirmDialog({ open, count, onClose, onConfirm }) {
  return (
    <Dialog open={open} onClose={onClose} title="Confirm Deletion">
      <div className="delete-confirm">
        <p className="delete-confirm__message">
          Are you sure you want to delete <strong>{count}</strong> ticket{count !== 1 ? 's' : ''}?
        </p>
        <p className="delete-confirm__warning">
          This action can be undone within 30 seconds after deletion.
        </p>
        <div className="delete-confirm__actions">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="danger" size="sm" onClick={onConfirm} aria-label={`Confirm delete ${count} tickets`}>
            Delete {count} ticket{count !== 1 ? 's' : ''}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

DeleteConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  count: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
}
