import { useState, useCallback, useEffect, useRef } from 'react'
import { fetchTickets } from '../services/api.js'

export default function useTickets() {
  const [tickets, setTickets] = useState([])
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasMore, setHasMore] = useState(true)
  const [filters, setFilters] = useState({})
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')

  const loadingRef = useRef(false)
  const abortRef = useRef(null)

  const loadPage = useCallback(async (pageNum, replace = false) => {
    if (loadingRef.current) return
    loadingRef.current = true
    setLoading(true)
    setError(null)

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const result = await fetchTickets({
        page: pageNum,
        pageSize: 25,
        filters,
        sortBy,
        sortDir,
        signal: controller.signal,
      })

      if (controller.signal.aborted) return

      setTickets(prev => replace ? result.tickets : [...prev, ...result.tickets])
      setTotalCount(result.totalCount)
      setTotalPages(result.totalPages)
      setPage(pageNum)
      setHasMore(pageNum < result.totalPages)
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(err.message || 'Failed to load tickets')
    } finally {
      setLoading(false)
      loadingRef.current = false
    }
  }, [filters, sortBy, sortDir])

  useEffect(() => {
    setTickets([])
    setPage(1)
    setHasMore(true)
    loadPage(1, true)

    return () => abortRef.current?.abort()
  }, [filters, sortBy, sortDir])

  const loadNextPage = useCallback(() => {
    if (hasMore && !loadingRef.current) {
      loadPage(page + 1)
    }
  }, [hasMore, page, loadPage])

  const updateTickets = useCallback((updater) => {
    setTickets(prev => {
      const updated = typeof updater === 'function' ? updater(prev) : updater
      return updated
    })
  }, [])

  const refreshTickets = useCallback(() => {
    abortRef.current?.abort()
    setTickets([])
    setPage(1)
    setHasMore(true)
    loadPage(1, true)
  }, [loadPage])

  const updateSort = useCallback((field) => {
    if (field === sortBy) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortDir('desc')
    }
  }, [sortBy])

  return {
    tickets,
    totalCount,
    totalPages,
    loading,
    error,
    hasMore,
    filters,
    sortBy,
    sortDir,
    setFilters,
    updateSort,
    loadNextPage,
    updateTickets,
    refreshTickets,
  }
}
