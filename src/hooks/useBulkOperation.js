import { useState, useCallback, useRef } from 'react'
import { processBatches } from '../services/batchProcessor.js'

export default function useBulkOperation() {
  const [status, setStatus] = useState('idle')
  const [results, setResults] = useState(null)
  const [batchProgress, setBatchProgress] = useState(null)
  const operatingRef = useRef(false)

  const execute = useCallback(async (ticketIds, apiFn, options = {}) => {
    if (operatingRef.current) return null
    operatingRef.current = true

    setStatus('processing')
    setResults(null)
    setBatchProgress(null)

    try {
      let response

      if (ticketIds.length > 20) {
        response = await processBatches(ticketIds, apiFn, {
          batchSize: 20,
          onProgress: (progress) => {
            setBatchProgress(progress)
            options.onProgress?.(progress)
          },
          ...options,
        })
      } else {
        response = await apiFn(ticketIds)
      }

      const allResults = response.results || []
      setResults(response)
      setStatus(response.summary?.failed > 0 ? 'partial' : 'completed')
      setBatchProgress(null)
      return response
    } catch (err) {
      setStatus('failed')
      setResults({ error: err.message })
      setBatchProgress(null)
      return null
    } finally {
      operatingRef.current = false
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setResults(null)
    setBatchProgress(null)
  }, [])

  const getFailedIds = useCallback(() => {
    if (!results?.results) return []
    return results.results
      .filter(r => r.status === 'failed')
      .map(r => r.ticketId)
  }, [results])

  return {
    status,
    results,
    batchProgress,
    isProcessing: status === 'processing',
    execute,
    reset,
    getFailedIds,
  }
}
