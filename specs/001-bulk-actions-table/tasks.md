# Tasks: Bulk Actions Data Table

**Input**: Design documents from `specs/001-bulk-actions-table/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/api-contracts.md, quickstart.md

**Tests**: Not explicitly requested — test tasks are excluded. Add test phases if TDD is desired.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Initialize Vite + React project and establish directory structure

- [x] T001 Initialize Vite + React project with `npm create vite@latest . -- --template react`, install React 18+ dependencies
- [x] T002 [P] Create directory structure per plan.md: src/components/{TicketTable,SelectionToolbar,BulkActions,Pagination,Filters,OperationResults,ui}/, src/hooks/, src/services/, src/mocks/, src/utils/
- [x] T003 [P] Set up base CSS with CSS custom properties, responsive breakpoints (320px, 768px, 1024px), and mobile-first defaults in src/App.css

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Mock data, API service, shared UI primitives, and app shell that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 [P] Implement utility helpers — ID generator (`TKT-XXXX` format), date formatters, status/priority constants, error reason list per api-contracts.md in src/utils/helpers.js
- [x] T005 [P] Create mock ticket data generator producing 200+ tickets with varied statuses (open, pending, resolved), priorities (low, medium, high, urgent), assignees, customers, and dates in src/mocks/tickets.js
- [x] T006 [P] Create static teammates dataset with 6-8 entries (id, name, email, avatar) in src/mocks/teammates.js
- [x] T007 [P] Build Checkbox component (controlled, with indeterminate state support) and Button component (variants: primary, danger, ghost; disabled + loading states) in src/components/ui/Checkbox.jsx and src/components/ui/Button.jsx
- [x] T008 Implement mock API service with fetchTickets endpoint — accepts page, pageSize, filters, sortBy, sortDir params; returns paginated response with totalCount; simulates 200-500ms delay per api-contracts.md in src/services/api.js
- [x] T009 Set up App shell with responsive layout container, app header, and main content area in src/App.jsx and src/main.jsx

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Viewing and Navigating the Ticket List (Priority: P1) MVP

**Goal**: Display a paginated table of 200+ support tickets with infinite scroll, filtering, and sorting. Mobile-responsive card layout.

**Independent Test**: Open the app, verify table shows ~25 rows with Subject, Status, Priority, Assignee, Created Date, Customer columns. Scroll to load more. Apply filters and sorts. Resize to mobile and verify card layout.

### Implementation for User Story 1

- [x] T010 [US1] Implement useTickets hook — manages page state, fetches via mock API, accumulates loaded tickets for infinite scroll, handles filter/sort params, exposes loading/error state in src/hooks/useTickets.js
- [x] T011 [P] [US1] Build TicketTable component — renders table element with header row (column labels), accepts tickets array, renders TicketRow for each ticket in src/components/TicketTable/TicketTable.jsx
- [x] T012 [P] [US1] Build TicketRow component — renders a table row with checkbox cell (visual only, wired in US2), subject, status badge, priority badge, assignee name, created date, customer name in src/components/TicketTable/TicketRow.jsx
- [x] T013 [US1] Build InfiniteScrollSentinel component — renders a hidden div observed by Intersection Observer; triggers useTickets.loadNextPage when visible; shows loading spinner during fetch in src/components/Pagination/InfiniteScrollSentinel.jsx
- [x] T014 [P] [US1] Build FilterBar component — status multi-select, priority multi-select, assignee dropdown (including "Unassigned"), text search input for subject; emits filter object to useTickets in src/components/Filters/FilterBar.jsx
- [x] T015 [P] [US1] Build SortControls — clickable column headers with ascending/descending indicators; supports sorting by createdAt, priority, status; emits sort params to useTickets in src/components/Filters/SortControls.jsx
- [x] T016 [US1] Integrate TicketTable, InfiniteScrollSentinel, FilterBar, and SortControls into App.jsx — wire useTickets hook, pass data down, handle loading/empty states
- [x] T017 [US1] Add responsive card layout for mobile — below 768px, each ticket renders as a card with stacked fields; checkboxes remain visible; filter controls collapse into an expandable drawer in src/components/TicketTable/TicketTable.jsx and src/App.css

**Checkpoint**: Table displays 200+ tickets with infinite scroll, filtering, sorting, and responsive mobile layout. Independently functional as a read-only ticket browser.

---

## Phase 4: User Story 2 — Selecting Tickets and Bulk Archive (Priority: P2)

**Goal**: Enable row selection (individual + page-level), show a selection toolbar with count, and perform bulk archive with pessimistic updates.

**Independent Test**: Click row checkboxes to select. Verify toolbar appears with count. Click header checkbox to select all visible. Click Archive, observe loading state, verify tickets update only after API confirms.

### Implementation for User Story 2

- [x] T018 [US2] Implement useSelection hook with SelectionContext — useReducer managing a Set of selected IDs; actions: toggleOne, selectPage, deselectPage, clearAll; provides selectedIds, isSelected(id), selectedCount in src/hooks/useSelection.jsx
- [x] T019 [US2] Wire checkbox interactions in TicketRow (toggle individual) and header checkbox in TicketTable (select/deselect all visible) to useSelection context in src/components/TicketTable/TicketTable.jsx and src/components/TicketTable/TicketRow.jsx
- [x] T020 [US2] Build SelectionToolbar component — conditionally rendered when selectedCount > 0; shows "{N} selected" label and Archive, Assign, Delete action buttons; positioned as sticky bar above table in src/components/SelectionToolbar/SelectionToolbar.jsx
- [x] T021 [US2] Add bulkArchive endpoint to mock API — accepts ticketIds array, applies ~15% per-item random failure, returns per-item results with operationId per api-contracts.md in src/services/api.js
- [x] T022 [US2] Implement useBulkOperation hook — executes a bulk API call, tracks operation status (idle, processing, completed, failed), exposes results and loading state in src/hooks/useBulkOperation.js
- [x] T023 [US2] Wire Archive button in SelectionToolbar to useBulkOperation — on click, call bulkArchive with selected IDs; show inline loading state on affected rows; on success, update ticket statuses in useTickets data; on complete, clear selection in src/components/SelectionToolbar/SelectionToolbar.jsx
- [x] T024 [US2] Implement pessimistic update flow — disable checkboxes and row interactions on tickets being processed; show row-level loading indicators; revert to original state on failure in src/components/TicketTable/TicketRow.jsx
- [x] T025 [US2] Add responsive fixed-bottom positioning for SelectionToolbar on mobile (below 768px) in src/components/SelectionToolbar/SelectionToolbar.jsx

**Checkpoint**: Selection and bulk archive work end-to-end. Toolbar appears/disappears with selection. Pessimistic updates confirmed. Independently testable.

---

## Phase 5: User Story 3 — Select All Across Pages and Bulk Assign (Priority: P3)

**Goal**: Enable cross-page "select all matching" and bulk assign via a teammate picker modal.

**Independent Test**: Apply a filter. Click header checkbox, then "Select all X matching." Verify count reflects all filtered tickets. Click Assign, pick a teammate, confirm assignment processes with progress.

### Implementation for User Story 3

- [x] T026 [US3] Extend useSelection hook with selectAllMatching mode — add boolean flag; when active, selectedCount returns total matching count from useTickets; deselecting any individual row exits selectAllMatching mode and switches to explicit Set mode in src/hooks/useSelection.jsx
- [x] T027 [US3] Add "Select all {totalCount} matching" banner link to SelectionToolbar — shown when header checkbox selects all visible rows; clicking it activates selectAllMatching mode in src/components/SelectionToolbar/SelectionToolbar.jsx
- [x] T028 [US3] Ensure selection respects active filters/sorts — when selectAllMatching is active and filters change, selection scope automatically updates to new filter criteria; when in explicit Set mode, clear IDs that are no longer in filtered results in src/hooks/useSelection.jsx
- [x] T029 [P] [US3] Add bulkAssign endpoint to mock API — accepts ticketIds and assigneeId, validates assigneeId exists, applies ~15% per-item failure, returns per-item results per api-contracts.md in src/services/api.js
- [x] T030 [P] [US3] Add fetchTeammates endpoint to mock API — returns static list of 6-8 teammates with 100-200ms delay, no failure injection per api-contracts.md in src/services/api.js
- [x] T031 [US3] Build Dialog shared UI primitive — modal overlay with backdrop, title, content slot, action buttons, close on escape/backdrop click, focus trap, responsive sizing in src/components/ui/Dialog.jsx
- [x] T032 [US3] Build AssignPicker component — renders inside Dialog; lists teammates from fetchTeammates with name and email; single-select with confirm/cancel buttons in src/components/BulkActions/AssignPicker.jsx
- [x] T033 [US3] Wire Assign button in SelectionToolbar → opens AssignPicker → on teammate select, call bulkAssign via useBulkOperation → update assignee in ticket data on success in src/components/SelectionToolbar/SelectionToolbar.jsx

**Checkpoint**: Cross-page selection and bulk assign with teammate picker work. Selection respects filters. Independently testable with filtered data.

---

## Phase 6: User Story 4 — Bulk Delete with Confirmation and Rollback (Priority: P4)

**Goal**: Delete tickets with confirmation dialog, process deletion, and offer a 30-second undo/rollback option via toast notification.

**Independent Test**: Select tickets, click Delete, verify confirmation dialog. Cancel preserves selection. Confirm deletes tickets. Undo within 30s restores them. Wait >30s and undo expires.

### Implementation for User Story 4

- [x] T034 [P] [US4] Add bulkDelete endpoint to mock API — accepts ticketIds, applies ~15% failure, generates rollbackToken with 30-second expiry, soft-deletes successful tickets per api-contracts.md in src/services/api.js
- [x] T035 [P] [US4] Add rollbackDelete endpoint to mock API — accepts rollbackToken, restores soft-deleted tickets if token not expired, returns restored/failed breakdown per api-contracts.md in src/services/api.js
- [x] T036 [US4] Build DeleteConfirmDialog component — renders inside Dialog; shows "Delete {N} tickets?" with warning text; Confirm (danger) and Cancel buttons in src/components/BulkActions/DeleteConfirmDialog.jsx
- [x] T037 [US4] Build Toast shared UI primitive — fixed-position notification with message, action button slot, auto-dismiss timer, manual dismiss, stacking support in src/components/ui/Toast.jsx
- [x] T038 [US4] Implement useRollback hook — stores rollback tokens from delete operations; manages 30-second countdown timer; exposes rollback() action and timeRemaining; clears expired tokens in src/hooks/useRollback.js
- [x] T039 [US4] Build RollbackToast component using Toast — shows "Deleted {N} tickets" with Undo button and countdown; on Undo click, calls rollbackDelete via useRollback; on success, restores tickets in useTickets data in src/components/OperationResults/RollbackToast.jsx
- [x] T040 [US4] Wire Delete button in SelectionToolbar → opens DeleteConfirmDialog → on confirm, call bulkDelete via useBulkOperation → on complete, show RollbackToast → remove deleted tickets from table in src/components/SelectionToolbar/SelectionToolbar.jsx

**Checkpoint**: Delete with confirmation and 30-second rollback work end-to-end. Cancel preserves selection. Undo restores tickets. Timer expiry clears rollback.

---

## Phase 7: User Story 5 — Handling Partial Failures and Error Recovery (Priority: P5)

**Goal**: When bulk operations partially fail, clearly report per-ticket outcomes with error reasons and enable retry of failed items.

**Independent Test**: Perform a bulk action on 10+ tickets. When partial failures occur (~15% rate), verify per-ticket breakdown shows success/failure with reasons. Verify failed items can be retried.

### Implementation for User Story 5

- [x] T041 [US5] Ensure mock API failure injection uses varied error reasons ("Server timeout", "Conflict: ticket locked", "Internal server error") randomly per api-contracts.md and deterministic reasons ("Already archived") when applicable in src/services/api.js
- [x] T042 [US5] Build OperationResultsPanel component — expandable panel showing per-ticket results in a list; each row shows ticket subject, status icon (success/failed), and error reason if failed; summary header with succeeded/failed counts in src/components/OperationResults/OperationResultsPanel.jsx
- [x] T043 [US5] Update useBulkOperation hook to accumulate per-item OperationResult objects, expose results array, and provide retryFailed() action that re-selects failed ticket IDs in src/hooks/useBulkOperation.js
- [x] T044 [US5] Wire OperationResultsPanel into the post-operation flow — display after any bulk action completes with partial or full failure; include "Retry failed ({N})" button that triggers retryFailed() in src/components/OperationResults/OperationResultsPanel.jsx
- [x] T045 [US5] Handle complete failure scenario — when all items fail, show OperationResultsPanel with full error report; preserve original selection for easy retry; show clear error banner in src/components/OperationResults/OperationResultsPanel.jsx

**Checkpoint**: Partial failures are clearly reported with per-ticket detail. Failed items can be retried. Complete failure scenario handled gracefully.

---

## Phase 8: User Story 6 — Batch Processing for Large Datasets (Priority: P6)

**Goal**: Process bulk operations on large selections in sequential batches of 20 with visible progress updates and data integrity guarantees.

**Independent Test**: Select all 200+ tickets, perform bulk archive. Verify progress updates show batch-by-batch processing ("60/200 processed"). Verify every ticket appears exactly once in final results.

### Implementation for User Story 6

- [x] T046 [US6] Implement batchProcessor service — accepts items array and API function; splits into chunks of 20; executes sequentially; calls onProgress callback after each batch with cumulative results per api-contracts.md batch contract in src/services/batchProcessor.js
- [x] T047 [US6] Build ProgressBar shared UI primitive — displays completed/total with percentage bar, label slot for custom text (e.g., "60 / 200 processed") in src/components/ui/ProgressBar.jsx
- [x] T048 [US6] Integrate batchProcessor into useBulkOperation — when selectedIds.length > 20, route through batchProcessor instead of single API call; expose batchProgress state (completedBatches, totalBatches, processedCount, totalCount) in src/hooks/useBulkOperation.js
- [x] T049 [US6] Build BatchProgress component — renders ProgressBar during batch operations; shows "Batch {N}/{total} — {processed}/{totalItems} processed"; updates after each batch completes in src/components/OperationResults/BatchProgress.jsx
- [x] T050 [US6] Validate data integrity across batches — ensure batchProcessor deduplicates input IDs, tracks processed set, verifies final results count matches input count; log warning if mismatch in src/services/batchProcessor.js

**Checkpoint**: Bulk operations on 200+ items process in batches of 20 with visible progress. All items accounted for in final results. No duplicates or omissions.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, responsive polish, and performance optimization across all stories

- [x] T051 [P] Handle edge case: prevent concurrent bulk operations — disable action buttons in SelectionToolbar while an operation is in progress; show "Operation in progress" if attempted in src/components/SelectionToolbar/SelectionToolbar.jsx
- [x] T052 [P] Handle edge case: header checkbox deselect after "select all matching" — exiting selectAllMatching mode clears all selections; re-entering individual mode in src/hooks/useSelection.jsx
- [x] T053 [P] Responsive polish — verify and fix all breakpoints (320px, 375px, 768px, 1024px+); test card layout, fixed toolbar, dialog sizing, filter drawer on mobile in src/App.css
- [x] T054 Performance optimization — memoize TicketRow with React.memo, memoize filtered/sorted results in useTickets, debounce search input in FilterBar (300ms) in src/components/TicketTable/TicketRow.jsx, src/hooks/useTickets.js, src/components/Filters/FilterBar.jsx
- [ ] T055 Run quickstart.md validation scenarios V1-V10 end-to-end to verify all acceptance criteria

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational — can start after Phase 2
- **US2 (Phase 4)**: Depends on US1 (needs the table and rows to add selection to)
- **US3 (Phase 5)**: Depends on US2 (extends selection model, adds second action)
- **US4 (Phase 6)**: Depends on US2 (uses selection + bulk operation patterns); independent of US3
- **US5 (Phase 7)**: Depends on US2 (enhances bulk operation result handling); independent of US3, US4
- **US6 (Phase 8)**: Depends on US2 (enhances bulk operation with batching); independent of US3, US4, US5
- **Polish (Phase 9)**: Depends on all desired user stories being complete

### User Story Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Foundational
    ↓
Phase 3: US1 (Table + Scroll + Filters) ← MVP
    ↓
Phase 4: US2 (Selection + Archive) ← Core interaction
    ↓
    ├── Phase 5: US3 (Select All + Assign) ──┐
    ├── Phase 6: US4 (Delete + Rollback) ────┤ Can be parallel after US2
    ├── Phase 7: US5 (Partial Failures) ─────┤
    └── Phase 8: US6 (Batch Processing) ─────┘
                                              ↓
                                    Phase 9: Polish
```

### Within Each User Story

- Models/data before services
- Services before UI components
- UI primitives before feature components
- Core implementation before integration wiring
- Story complete before next priority (sequential) or proceed in parallel (US3-US6 after US2)

### Parallel Opportunities

**Phase 2 (Foundational)**: T004, T005, T006, T007 can all run in parallel (different files, no deps)

**Phase 3 (US1)**: T011 + T012 parallel (TicketTable + TicketRow); T014 + T015 parallel (FilterBar + SortControls)

**Phase 4 (US2)**: No significant parallelism — tasks are sequential (hook → wiring → toolbar → API → operation)

**Phase 5 (US3)**: T029 + T030 parallel (bulkAssign + fetchTeammates API endpoints)

**Phase 6 (US4)**: T034 + T035 parallel (bulkDelete + rollbackDelete API endpoints)

**After US2 completes**: US3, US4, US5, US6 can proceed in parallel (different components, different hooks extensions, different API endpoints)

**Phase 9 (Polish)**: T051, T052, T053 can all run in parallel (different files)

---

## Parallel Example: After US2 Completes

```
# These four stories can proceed simultaneously after US2:

Developer A (US3):
  T026 → T027 → T028 → T029+T030 → T031 → T032 → T033

Developer B (US4):
  T034+T035 → T036 → T037 → T038 → T039 → T040

Developer C (US5):
  T041 → T042 → T043 → T044 → T045

Developer D (US6):
  T046 → T047 → T048 → T049 → T050
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Verify table, scroll, filters, sort, responsive layout
5. A functional read-only ticket browser is ready to demo

### Core Interaction (US1 + US2)

1. MVP above
2. Complete Phase 4: User Story 2
3. **STOP and VALIDATE**: Selection, toolbar, archive, pessimistic updates working
4. The core select-and-act pattern is proven

### Full Feature (Sequential)

1. Core Interaction above
2. US3 → US4 → US5 → US6 → Polish
3. Each story adds capability without breaking previous stories

### Full Feature (Parallel Team)

1. Complete Setup + Foundational + US1 + US2 together
2. Split US3, US4, US5, US6 across developers
3. Converge on Polish phase
4. Wall-clock time: ~40% faster than sequential

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable after its dependencies
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- No test tasks included — add test phases per story if TDD is desired
