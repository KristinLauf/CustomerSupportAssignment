import { useReducer, useCallback } from 'react'

const initialState = {
  processingIds: new Set(),
  results: null,
  rollbackInfo: null,
  batchProgress: null,
}

function operationReducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...state, processingIds: new Set(action.ids), batchProgress: null, results: null }
    case 'PROGRESS':
      return { ...state, batchProgress: action.progress }
    case 'COMPLETE':
      return { ...state, processingIds: new Set(), batchProgress: null, results: action.results }
    case 'SET_ROLLBACK':
      return { ...state, rollbackInfo: action.rollbackInfo }
    case 'DISMISS_RESULTS':
      return { ...state, results: null }
    case 'DISMISS_ROLLBACK':
      return { ...state, rollbackInfo: null }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

export default function useOperationState() {
  const [state, dispatch] = useReducer(operationReducer, initialState)

  const startOperation = useCallback((ids) => {
    dispatch({ type: 'START', ids })
  }, [])

  const updateProgress = useCallback((progress) => {
    dispatch({ type: 'PROGRESS', progress })
  }, [])

  const completeOperation = useCallback((results) => {
    dispatch({ type: 'COMPLETE', results })
  }, [])

  const setRollbackInfo = useCallback((rollbackInfo) => {
    dispatch({ type: 'SET_ROLLBACK', rollbackInfo })
  }, [])

  const dismissResults = useCallback(() => {
    dispatch({ type: 'DISMISS_RESULTS' })
  }, [])

  const dismissRollback = useCallback(() => {
    dispatch({ type: 'DISMISS_ROLLBACK' })
  }, [])

  return {
    ...state,
    startOperation,
    updateProgress,
    completeOperation,
    setRollbackInfo,
    dismissResults,
    dismissRollback,
  }
}
