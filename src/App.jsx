import { useCallback } from 'react'
import PropTypes from 'prop-types'
import useTickets from './hooks/useTickets.js'
import useOperationState from './hooks/useOperationState.js'
import TicketTable from './components/TicketTable/TicketTable.jsx'
import InfiniteScrollSentinel from './components/Pagination/InfiniteScrollSentinel.jsx'
import FilterBar from './components/Filters/FilterBar.jsx'
import SortControls from './components/Filters/SortControls.jsx'
import SelectionToolbar from './components/SelectionToolbar/SelectionToolbar.jsx'
import OperationResultsPanel from './components/OperationResults/OperationResultsPanel.jsx'
import RollbackToast from './components/OperationResults/RollbackToast.jsx'
import BatchProgress from './components/OperationResults/BatchProgress.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { SelectionProvider, useSelectionContext } from './hooks/useSelection.jsx'
import './App.css'

function AppContent() {
  const {
    tickets, totalCount, loading, error, hasMore, filters,
    sortBy, sortDir, setFilters, updateSort, loadNextPage,
    updateTickets, refreshTickets,
  } = useTickets()

  const selection = useSelectionContext()
  const opState = useOperationState()

  const handleRetry = useCallback(() => {
    if (!opState.results?.results) return
    const failedIds = opState.results.results
      .filter(r => r.status === 'failed')
      .map(r => r.ticketId)
    if (failedIds.length > 0) {
      selection.setIds(failedIds)
      opState.dismissResults()
    }
  }, [opState, selection])

  const loadNextPageStable = useCallback(() => {
    loadNextPage()
  }, [loadNextPage])

  return (
    <div className="app">
      <header className="app-header">
        <h1>Customer Support</h1>
        <span className="app-header__count">{totalCount} tickets</span>
      </header>
      <main className="app-main">
        <FilterBar filters={filters} onFiltersChange={setFilters} />
        <SortControls sortBy={sortBy} sortDir={sortDir} onSort={updateSort} />

        <SelectionToolbar
          tickets={tickets}
          totalCount={totalCount}
          updateTickets={updateTickets}
          refreshTickets={refreshTickets}
          opState={opState}
          filters={filters}
          sortBy={sortBy}
          sortDir={sortDir}
        />

        {opState.batchProgress && (
          <BatchProgress progress={opState.batchProgress} />
        )}

        {opState.results && (
          <OperationResultsPanel
            results={opState.results}
            onClose={opState.dismissResults}
            onRetry={opState.results?.summary?.failed > 0 ? handleRetry : null}
          />
        )}

        <ErrorBoundary>
          <TicketTable
            tickets={tickets}
            selectedIds={selection.selectedIds}
            selectAllMatching={selection.selectAllMatching}
            onToggleSelect={selection.toggleOne}
            onSelectPage={selection.selectPage}
            onDeselectPage={selection.deselectPage}
            processingIds={opState.processingIds}
            loading={loading}
          />
        </ErrorBoundary>

        <InfiniteScrollSentinel
          onIntersect={loadNextPageStable}
          hasMore={hasMore}
          loading={loading}
        />

        {error && (
          <div className="error-banner" role="alert">
            <p>{error}</p>
            <button className="btn btn--ghost btn--sm" onClick={refreshTickets}>Retry</button>
          </div>
        )}
      </main>

      {opState.rollbackInfo && (
        <RollbackToast
          rollbackInfo={opState.rollbackInfo}
          refreshTickets={refreshTickets}
          onClose={opState.dismissRollback}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <SelectionProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </SelectionProvider>
  )
}
