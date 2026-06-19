# Research: Bulk Actions Data Table

**Date**: 2026-06-17 | **Plan**: [plan.md](plan.md)

## R1: Infinite Scroll Strategy

**Decision**: Use the Intersection Observer API with a sentinel element at the bottom of the table.

**Rationale**: Native browser API, zero dependencies, excellent performance. A hidden `<div>` at the end of the rendered rows triggers the next page fetch when it enters the viewport. This avoids scroll event listeners (which require throttling/debouncing) and works naturally with the browser's rendering pipeline.

**Alternatives considered**:
- Scroll event listener with throttle — more complex, worse performance, needs manual cleanup
- Third-party virtual scroll library (react-window, react-virtuoso) — adds dependency; unnecessary for 200 items where DOM node count is manageable with pagination batches of 25

## R2: Selection Model for Cross-Page "Select All"

**Decision**: Dual-mode selection — an explicit `Set<ticketId>` for individual/page selections, plus a boolean `selectAllMatching` flag for cross-page select-all. When `selectAllMatching` is true, the selection conceptually includes all tickets matching the current filter criteria. Individual deselections switch back to explicit set mode.

**Rationale**: Storing 200+ IDs in a Set is trivial at this scale, but the `selectAllMatching` flag communicates intent to the bulk operation layer — it means "send the filter criteria to the API" rather than "send 200 IDs." This pattern matches how Gmail and similar UIs handle cross-page selection.

**Alternatives considered**:
- Always enumerate all IDs — works at 200 items but doesn't model the "all matching" concept; forces the client to know all IDs upfront
- Server-side selection tracking — overkill for a mocked client-side app

## R3: Pessimistic Update Strategy

**Decision**: Disable UI interactions on affected tickets during processing. Show inline loading states on rows being processed. Only update ticket state (status, assignee, visibility) after the API confirms success. On failure, revert to pre-operation state and show error.

**Rationale**: Pessimistic updates are explicitly required by the spec. The implementation is simpler than optimistic updates (no rollback state to maintain for archive/assign) and gives users an honest view of what the system has actually done.

**Alternatives considered**:
- Optimistic updates with rollback — spec explicitly requires pessimistic; optimistic introduces complexity around partial failures

## R4: Batch Processing Architecture

**Decision**: Process bulk operations in sequential batches of 20 items. Each batch is a single mock API call. Progress updates fire after each batch completes. If a batch partially fails (some items succeed, some fail), record per-item results and continue to the next batch.

**Rationale**: Batch size of 20 balances progress granularity (10 updates for 200 items) against overhead (not too many round-trips). Sequential batching prevents overwhelming the mock API and makes progress linear and predictable. Per-item results within each batch enable the partial-failure reporting the spec requires.

**Alternatives considered**:
- Single request for all items — no progress visibility, all-or-nothing failure
- Parallel batches — harder to report ordered progress; risk of race conditions in mock state
- Per-item requests — too many round-trips (200 calls), poor progress UX

## R5: Delete Rollback Mechanism

**Decision**: On delete, soft-delete tickets (mark as deleted, remove from active list) and store the deleted ticket snapshots in an in-memory undo stack. Present a toast/banner with "Undo" button. The rollback restores tickets from the snapshot. The undo option expires after 30 seconds or on the next navigation/action.

**Rationale**: Soft-delete + undo stack is the standard pattern for destructive actions in web apps (Gmail, Slack). 30-second window gives users time to notice mistakes without holding deleted state indefinitely.

**Alternatives considered**:
- Hard delete with server-side trash — requires persistent backend, out of scope for mock
- Modal confirmation only (no rollback) — spec explicitly requires rollback capability
- Infinite undo window — risks stale state and memory leaks in long sessions

## R6: Mock API Failure Strategy

**Decision**: The mock API applies a configurable failure rate (~15%) at the per-item level within each batch. Failures are random (uniform distribution). Each failed item gets an error reason from a predefined list (e.g., "Server timeout", "Conflict: ticket locked", "Internal error"). Delays are random between 200-1000ms per batch.

**Rationale**: Per-item failures within batches create realistic partial-success scenarios that exercise the error reporting UI. A ~15% rate means most operations partially succeed (exercising both paths) without being so high that the app feels broken.

**Alternatives considered**:
- Per-batch failure (entire batch fails or succeeds) — doesn't exercise partial-success UI
- Deterministic failures (every Nth item) — too predictable, doesn't simulate real API behavior

## R7: Responsive Design Approach

**Decision**: Mobile-first CSS with flexbox/grid layouts. The table converts to a card-based layout on screens below 768px. Selection checkboxes remain visible. The selection toolbar becomes a fixed bottom bar on mobile. Filter controls collapse into a dropdown/drawer. No CSS framework dependency — plain CSS with CSS custom properties for theming.

**Rationale**: A data table with checkboxes doesn't work on small screens as-is. Card layout preserves all data visibility and interaction capability. Fixed bottom toolbar ensures bulk actions are always reachable on mobile without scrolling back to the top.

**Alternatives considered**:
- Horizontal scrolling table on mobile — poor UX, hard to select checkboxes while scrolling
- CSS framework (Tailwind, Bootstrap) — adds dependency; plain CSS is sufficient for this scope
- Hide columns on mobile — loses data visibility, defeats the purpose of the table

## R8: State Management

**Decision**: React Context + useReducer for selection state and operation state. Custom hooks encapsulate all logic. No external state management library.

**Rationale**: The state graph is local to this feature (no cross-feature concerns). Two contexts — SelectionContext and OperationContext — keep concerns separate. useReducer handles the complex selection state transitions (individual toggle, page select, select-all, clear) more predictably than useState.

**Alternatives considered**:
- Redux/Zustand — overkill for a single-feature app with no cross-feature state
- useState only — selection transitions are complex enough to benefit from a reducer
- React Query / TanStack Query — useful for real APIs but adds complexity over a simple in-memory mock
