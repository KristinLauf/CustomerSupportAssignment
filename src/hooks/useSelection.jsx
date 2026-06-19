import { createContext, useContext, useReducer, useCallback } from 'react'

const SelectionContext = createContext(null)

const initialState = {
  selectedIds: new Set(),
  selectAllMatching: false,
}

function selectionReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_ONE': {
      const next = new Set(state.selectedIds)
      if (state.selectAllMatching) {
        return { selectedIds: new Set(), selectAllMatching: false }
      }
      if (next.has(action.id)) {
        next.delete(action.id)
      } else {
        next.add(action.id)
      }
      return { ...state, selectedIds: next }
    }
    case 'SELECT_PAGE': {
      const next = new Set(state.selectedIds)
      action.ids.forEach(id => next.add(id))
      return { ...state, selectedIds: next, selectAllMatching: false }
    }
    case 'DESELECT_PAGE': {
      if (state.selectAllMatching) {
        return { selectedIds: new Set(), selectAllMatching: false }
      }
      const next = new Set(state.selectedIds)
      action.ids.forEach(id => next.delete(id))
      return { ...state, selectedIds: next }
    }
    case 'SELECT_ALL_MATCHING':
      return { ...state, selectAllMatching: true, selectedIds: new Set() }
    case 'CLEAR_ALL':
      return { selectedIds: new Set(), selectAllMatching: false }
    case 'SET_IDS':
      return { ...state, selectedIds: new Set(action.ids), selectAllMatching: false }
    default:
      return state
  }
}

export function SelectionProvider({ children }) {
  const [state, dispatch] = useReducer(selectionReducer, initialState)

  const toggleOne = useCallback((id) => dispatch({ type: 'TOGGLE_ONE', id }), [])
  const selectPage = useCallback((ids) => dispatch({ type: 'SELECT_PAGE', ids }), [])
  const deselectPage = useCallback((ids) => dispatch({ type: 'DESELECT_PAGE', ids }), [])
  const selectAllMatching = useCallback(() => dispatch({ type: 'SELECT_ALL_MATCHING' }), [])
  const clearAll = useCallback(() => dispatch({ type: 'CLEAR_ALL' }), [])
  const setIds = useCallback((ids) => dispatch({ type: 'SET_IDS', ids }), [])

  const isSelected = useCallback((id) => {
    return state.selectAllMatching || state.selectedIds.has(id)
  }, [state.selectedIds, state.selectAllMatching])

  const activateSelectAll = useCallback(() => dispatch({ type: 'SELECT_ALL_MATCHING' }), [])

  const value = {
    selectedIds: state.selectedIds,
    selectAllMatching: state.selectAllMatching,
    selectedCount: state.selectAllMatching ? null : state.selectedIds.size,
    isSelected,
    toggleOne,
    selectPage,
    deselectPage,
    activateSelectAll,
    clearAll,
    setIds,
  }

  return (
    <SelectionContext.Provider value={value}>
      {children}
    </SelectionContext.Provider>
  )
}

export function useSelectionContext() {
  const ctx = useContext(SelectionContext)
  if (!ctx) throw new Error('useSelectionContext must be used within SelectionProvider')
  return ctx
}

export default useSelectionContext
