# Implementation Plan: Bulk Actions Data Table

**Date**: 2026-06-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-bulk-actions-table/spec.md`

## Summary

Build a responsive React single-page application that displays a paginated data table of 200+ customer support tickets with infinite scroll. Users select tickets individually, by page, or across all pages, then perform bulk actions (archive, assign, delete) against a mocked API. The mock API introduces realistic delays and random failures. The UI handles pessimistic updates, partial-success reporting with per-ticket breakdowns, batched processing with progress visibility, delete confirmation dialogs, and session-scoped rollback.

## Technical Context

**Language/Version**: JavaScript (ES2022+) with JSX

**Primary Dependencies**: React 18+, Vite (build tooling)

**Storage**: In-memory mock data store (no persistent backend)

**Testing**: Vitest + React Testing Library

**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge), responsive down to 320px mobile

**Project Type**: Single-page web application (React SPA)

**Performance Goals**: Initial render under 1s, infinite scroll batch load under 500ms, selection toolbar appears within 200ms of interaction

**Constraints**: Must work without a real backend; all API behavior simulated client-side with configurable delays (200-1000ms) and failure rates (~15%)

**Scale/Scope**: 200+ generated tickets, 6-8 predefined teammates, single-user context

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only template placeholders — no principles defined. No gates to enforce. Proceeding without constraints.

**Post-Phase 1 re-check**: No violations. Constitution remains unpopulated.

## Project Structure

### Documentation (this feature)

```text
specs/001-bulk-actions-table/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── api-contracts.md # Mock API endpoint contracts
└── tasks.md             # Phase 2 output (created by /speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── TicketTable/        # Table container, row rendering, header
│   ├── SelectionToolbar/   # Floating toolbar with count + action buttons
│   ├── BulkActions/        # Archive, Assign picker, Delete confirm dialog
│   ├── Pagination/         # Infinite scroll trigger, loading sentinel
│   ├── Filters/            # Filter bar, sort controls
│   ├── OperationResults/   # Partial success/failure report, rollback prompt
│   └── ui/                 # Shared primitives (Button, Checkbox, Dialog, Toast, ProgressBar)
├── hooks/
│   ├── useTickets.js       # Data fetching, filtering, sorting, pagination
│   ├── useSelection.js     # Row/page/all selection state management
│   ├── useBulkOperation.js # Batch processing, progress tracking, result collection
│   └── useRollback.js      # Delete undo stack with session-scoped expiry
├── services/
│   ├── api.js              # Mock API client with delay + failure injection
│   └── batchProcessor.js   # Chunked execution engine with progress callbacks
├── mocks/
│   ├── tickets.js          # 200+ generated ticket records
│   └── teammates.js        # Static teammate list
├── utils/
│   └── helpers.js          # ID generators, formatters, constants
├── App.jsx                 # Root component, layout shell
├── App.css                 # Global + responsive styles
├── main.jsx                # Entry point
└── index.html              # HTML shell

tests/
├── components/             # Component render + interaction tests
├── hooks/                  # Hook behavior tests
└── services/               # API + batch processor tests
```

**Structure Decision**: Single-project React SPA with Vite. Components are organized by feature domain (TicketTable, SelectionToolbar, BulkActions) for discoverability. Custom hooks encapsulate business logic (selection, bulk operations, rollback). Mock data and API simulation live in `mocks/` and `services/` respectively. No backend directory — all API behavior is in-process.

## Complexity Tracking

No constitution violations to justify.
