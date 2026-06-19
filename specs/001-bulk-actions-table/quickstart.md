# Quickstart Validation Guide: Bulk Actions Data Table

**Date**: 2026-06-17 | **Plan**: [plan.md](plan.md)

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

## Setup

```bash
npm install
npm run dev
```

The app opens at `http://localhost:5173` (Vite default).

## Validation Scenarios

### V1: Table Display and Infinite Scroll

1. Open the app in a browser
2. **Verify**: Table displays ~25 ticket rows with columns: Subject, Status, Priority, Assignee, Created Date, Customer
3. **Verify**: Each row has a selection checkbox; header row has a checkbox
4. Scroll to the bottom of the table
5. **Verify**: Next batch of 25 tickets loads automatically (loading indicator appears briefly)
6. Continue scrolling until all 200+ tickets are loaded
7. **Verify**: No performance degradation or layout shifts during scroll loading

### V2: Responsive Layout

1. Open browser DevTools, toggle device toolbar
2. Set viewport to 375px width (mobile)
3. **Verify**: Table converts to a card-based layout
4. **Verify**: Checkboxes remain visible and tappable
5. **Verify**: Filter controls are accessible (collapsed/drawer)
6. Set viewport to 768px width (tablet)
7. **Verify**: Layout adapts appropriately between card and table views

### V3: Selection Modes

1. Click a single row's checkbox
2. **Verify**: Selection toolbar appears showing "1 selected" with Archive, Assign, Delete buttons
3. Click two more row checkboxes
4. **Verify**: Toolbar updates to "3 selected"
5. Click the header checkbox
6. **Verify**: All ~25 visible rows are selected, toolbar shows "25 selected"
7. Uncheck the header checkbox
8. **Verify**: All rows deselected, toolbar disappears
9. Click the header checkbox, then click the "Select all X matching" link in the toolbar
10. **Verify**: Toolbar shows total matching count (e.g., "237 selected")

### V4: Filtering with Selection

1. Apply a status filter (e.g., show only "open" tickets)
2. **Verify**: Table updates to show only matching tickets
3. Use "Select all matching"
4. **Verify**: Count reflects only filtered tickets, not the full dataset
5. Apply a sort (e.g., by priority descending)
6. **Verify**: Selection persists; sort reorders without losing selection

### V5: Bulk Archive

1. Select 3-5 tickets
2. Click "Archive" in the toolbar
3. **Verify**: Loading indicator appears on selected rows / toolbar
4. **Verify**: UI does NOT update ticket status until operation completes (pessimistic)
5. Wait for completion
6. **Verify**: Successfully archived tickets show updated status; toolbar clears
7. If any items failed, **Verify**: failure details appear with per-ticket breakdown (see V8)

### V6: Bulk Assign

1. Select several tickets
2. Click "Assign to..." in the toolbar
3. **Verify**: Teammate picker opens with 6-8 teammates listed
4. Select a teammate
5. **Verify**: Loading/progress state shown during processing
6. Wait for completion
7. **Verify**: Successfully assigned tickets show the new assignee name

### V7: Bulk Delete with Rollback

1. Select 3 tickets, note their subjects
2. Click "Delete" in the toolbar
3. **Verify**: Confirmation dialog appears stating "Delete 3 tickets?" with clear warning
4. Click "Cancel"
5. **Verify**: Nothing deleted, selection preserved
6. Click "Delete" again, then "Confirm"
7. **Verify**: Tickets are removed from the table after processing completes
8. **Verify**: A toast/banner appears with "Undo" button
9. Click "Undo" within 30 seconds
10. **Verify**: Deleted tickets are restored to the table in their previous state
11. Repeat deletion but wait >30 seconds without clicking Undo
12. **Verify**: Undo option expires and disappears

### V8: Partial Failure Handling

1. Select 10+ tickets (increases chance of random failures)
2. Click "Archive"
3. Wait for completion
4. **If partial failure occurs** (expected ~15% of items):
   - **Verify**: Results panel shows per-ticket breakdown
   - **Verify**: Each ticket shows either "Success" or "Failed" with error reason
   - **Verify**: Successfully processed tickets are updated in the table
   - **Verify**: Failed tickets remain in their original state
5. Repeat the action a few times to observe random failure behavior

### V9: Batch Processing (Large Selection)

1. Clear any filters to see all tickets
2. Select all matching (200+ tickets)
3. Click "Archive"
4. **Verify**: Progress indicator shows batch progress (e.g., "60 / 200 processed")
5. **Verify**: Progress updates as each batch of ~20 completes
6. Wait for completion
7. **Verify**: Final results account for all 200+ tickets — every ticket shows success or failure

### V10: Error Recovery

1. Select several tickets
2. Perform a bulk action
3. If failures occur, **Verify**: Selection of failed items is preserved or easily re-selectable for retry
4. **Verify**: Retrying the action on failed items works correctly

## Running Tests

```bash
npm test
```

**Verify**: All unit and component tests pass.

```bash
npm run test:coverage
```

**Verify**: Coverage reports generated for components, hooks, and services.
