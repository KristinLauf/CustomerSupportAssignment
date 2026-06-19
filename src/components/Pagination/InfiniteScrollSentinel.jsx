import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import './InfiniteScrollSentinel.css'

export default function InfiniteScrollSentinel({ onIntersect, hasMore, loading }) {
  const sentinelRef = useRef(null)
  const callbackRef = useRef(onIntersect)
  callbackRef.current = onIntersect

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasMore) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading) {
          callbackRef.current()
        }
      },
      { rootMargin: '200px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loading])

  if (!hasMore && !loading) return null

  return (
    <div ref={sentinelRef} className="infinite-scroll-sentinel">
      {loading && (
        <div className="infinite-scroll-sentinel__loading">
          <span className="spinner" aria-hidden="true" />
          <span>Loading more tickets...</span>
        </div>
      )}
    </div>
  )
}

InfiniteScrollSentinel.propTypes = {
  onIntersect: PropTypes.func.isRequired,
  hasMore: PropTypes.bool.isRequired,
  loading: PropTypes.bool.isRequired,
}
