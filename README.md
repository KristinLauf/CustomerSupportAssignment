# Customer Support Bulk Actions

A React single-page application that simulates a customer support ticket management system with bulk actions. Built as a frontend-only app with a fully mocked API layer that introduces realistic delays and random failures.

## Running Locally

```bash
npm install
npm run dev
```

Opens at [http://localhost:5173](http://localhost:5173). That's it — no backend, no database, no environment variables.

To build for production:

```bash
npm run build
npm run preview
```

## Selection Model

The selection system uses a **dual-mode approach** managed through React Context + `useReducer`:

**Explicit mode** — A `Set<ticketId>` tracks individually selected ticket IDs. Clicking a row checkbox adds or removes an ID. Clicking the header checkbox selects or deselects all visible rows on the current page. This is the default mode.

**Select-all-matching mode** — A boolean `selectAllMatching` flag. When the user clicks "Select all {N} matching" in the toolbar, the selection conceptually includes every ticket matching the current filter/sort criteria across all pages — without enumerating every ID upfront. Deselecting any individual row drops back to explicit mode.

This mirrors how Gmail handles cross-page selection. The flag communicates *intent* to the bulk operation layer: "operate on the filter criteria, not a list of IDs." When a bulk action fires in select-all mode, the toolbar resolves the full ID list by paginating through the mock API before dispatching.

The reducer handles six actions: `TOGGLE_ONE`, `SELECT_PAGE`, `DESELECT_PAGE`, `SELECT_ALL_MATCHING`, `CLEAR_ALL`, and `SET_IDS` (used to re-select failed items after a partial failure).

## API Contract

The mock API is implemented as async functions in `src/services/api.js` that simulate real network behavior — random delays (200–800ms) and a ~15% per-item failure rate.

Six endpoints:

| Endpoint | Purpose |
|----------|---------|
| `fetchTickets(params)` | Paginated read with filters and sorting. 200-500ms delay, no failures. |
| `bulkArchive(ticketIds)` | Sets status to `archived`. Returns per-item success/failure results. |
| `bulkAssign(ticketIds, assigneeId)` | Reassigns tickets. Validates the assignee exists. |
| `bulkDelete(ticketIds)` | Soft-deletes tickets. Returns a `rollbackToken` valid for 30 seconds. |
| `rollbackDelete(token)` | Restores soft-deleted tickets if the token hasn't expired. |
| `fetchTeammates()` | Returns a static list of 8 teammates. No failures. |

Every bulk endpoint returns the same response shape:

```json
{
  "operationId": "op-001",
  "results": [
    { "ticketId": "TKT-0001", "status": "success", "error": null },
    { "ticketId": "TKT-0002", "status": "failed", "error": "Server timeout" }
  ],
  "summary": { "total": 2, "succeeded": 1, "failed": 1 }
}
```

If I were designing this for a real backend, the key changes would be:

- Bulk operations would be a single POST that returns an `operationId`, with status polled via GET or pushed over a WebSocket. The client wouldn't hold the connection open for 200 items.
- `selectAllMatching` would send the filter criteria to the server, letting it resolve the matching set — the client would never enumerate all IDs.
- Rollback would be server-managed with a persistent soft-delete flag and a cleanup job, not an in-memory 30-second timer.

## Handling Partial Failure

Bulk operations are **pessimistic** — the UI doesn't update until the server confirms each item's outcome. This is the core design decision: no optimistic shortcuts.

When a bulk action runs:

1. **Processing state** — Selected rows get a yellow highlight and their checkboxes are disabled. The toolbar shows a loading indicator. No status changes appear in the UI yet.

2. **Batch processing** — For selections over 20 items, the `batchProcessor` service splits the work into sequential chunks of 20. A progress bar shows `"Batch 3/10 — 60 / 200 processed"`. Each batch fires independently — a failure in batch 3 doesn't abort batches 4-10.

3. **Per-item results** — When the operation completes, an `OperationResultsPanel` appears with a summary ("15 succeeded, 3 failed") and an expandable detail list. Each ticket shows a success/failure icon and, for failures, the specific error reason ("Server timeout", "Conflict: ticket locked", etc.).

4. **Selective retry** — Successfully processed tickets are updated in the table and removed from the selection. Failed tickets remain selected (via `SET_IDS` dispatch), and a "Retry failed (3)" button re-triggers the operation on just those items.

5. **Complete failure** — If every item fails, the panel shows a full error report and the original selection is preserved for immediate retry.

For deletes specifically, a `RollbackToast` appears with a 30-second countdown and an "Undo" button. Clicking Undo calls `rollbackDelete` with the token from the original response.

## Moments Where I Steered the AI

**1. Specifying pessimistic updates and partial failure granularity.** The initial prompt could have been interpreted as a simple table with three buttons. I deliberately specified that operations must be pessimistic (no optimistic UI updates), that partial failures must identify *exactly which items* succeeded and failed, and that users must be able to track individual item status within a bulk operation. Without this, the AI would likely have implemented optimistic updates with a single success/error toast — which is the simpler and more common pattern, but misses the real complexity of bulk operations.

**2. Requiring batched processing with progress visibility.** I explicitly called out that large datasets must be processed in optimized batches rather than a single request. This pushed the architecture toward a `batchProcessor` service with progress callbacks and a `BatchProgress` component, rather than a simpler fire-and-forget approach. The AI's default would have been to send all 200+ IDs in one API call with no progress feedback.

## What I'd Do Differently With More Time

**Add integration tests with realistic user flows.** The app has no test suite. With more time, I'd add Vitest + React Testing Library tests that simulate full user journeys: select 10 tickets, archive, verify the results panel shows 8 succeeded / 2 failed, click retry, verify only the 2 failed items are re-processed. The mock API's random failures make this tricky — I'd add a `setFailureRate(0)` test helper to make outcomes deterministic, then test the failure paths by setting specific tickets to always fail. This would catch the integration bugs that are hardest to find manually: selection state not clearing after a partial failure, rollback timers leaking across operations, batch progress not resetting between actions.
