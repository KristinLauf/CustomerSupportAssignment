import PropTypes from 'prop-types'
import ProgressBar from '../ui/ProgressBar.jsx'
import './BatchProgress.css'

export default function BatchProgress({ progress }) {
  if (!progress) return null

  const { completedBatches, totalBatches, processedCount, totalCount } = progress

  return (
    <div className="batch-progress" role="status" aria-live="polite">
      <ProgressBar
        current={processedCount}
        total={totalCount}
        label={`Batch ${completedBatches}/${totalBatches} — ${processedCount} / ${totalCount} processed`}
      />
    </div>
  )
}

BatchProgress.propTypes = {
  progress: PropTypes.shape({
    completedBatches: PropTypes.number.isRequired,
    totalBatches: PropTypes.number.isRequired,
    processedCount: PropTypes.number.isRequired,
    totalCount: PropTypes.number.isRequired,
  }),
}
