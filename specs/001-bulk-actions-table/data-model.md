# Data Model: Bulk Actions Data Table

**Date**: 2026-06-17 | **Plan**: [plan.md](plan.md)

## Entities

### Ticket

Represents a customer support request.

| Field       | Type     | Description                                           | Constraints                                           |
|-------------|----------|-------------------------------------------------------|-------------------------------------------------------|
| id          | string   | Unique identifier                                     | Required, immutable, format: `TKT-XXXX`               |
| subject     | string   | Brief description of the support request              | Required, 1-200 characters                            |
| status      | enum     | Current lifecycle state                               | One of: `open`, `pending`, `resolved`, `archived`     |
| priority    | enum     | Urgency level                                         | One of: `low`, `medium`, `high`, `urgent`             |
| assigneeId  | string   | ID of the teammate assigned to this ticket            | Nullable (unassigned tickets)                         |
| customerName| string   | Name of the customer who submitted the request        | Required                                              |
| customerEmail| string  | Email of the customer                                 | Required, valid email format                          |
| createdAt   | datetime | When the ticket was created                           | Required, immutable                                   |
| updatedAt   | datetime | When the ticket was last modified                     | Required, auto-updated on any change                  |

**State transitions**:
- `open` → `pending` (when assigned)
- `open` → `resolved` (when resolved directly)
- `pending` → `resolved` (when resolved)
- `open` | `pending` | `resolved` → `archived` (via bulk archive)
- Any status → deleted (soft-delete via bulk delete, restorable)

### Teammate

Represents a support agent available for ticket assignment.

| Field  | Type   | Description                        | Constraints              |
|--------|--------|------------------------------------|--------------------------|
| id     | string | Unique identifier                  | Required, immutable      |
| name   | string | Display name                       | Required                 |
| email  | string | Work email                         | Required                 |
| avatar | string | URL or initials for visual display | Optional                 |

**Notes**: Static dataset, 6-8 predefined teammates. Not modifiable through the UI.

### BulkOperation

Represents a batch action applied to multiple tickets.

| Field       | Type     | Description                                    | Constraints                                  |
|-------------|----------|------------------------------------------------|----------------------------------------------|
| id          | string   | Unique operation identifier                    | Required, auto-generated                     |
| type        | enum     | Action being performed                         | One of: `archive`, `assign`, `delete`        |
| status      | enum     | Overall operation state                        | One of: `pending`, `processing`, `completed`, `failed` |
| targetIds   | string[] | IDs of tickets targeted by this operation      | Required, non-empty                          |
| assigneeId  | string   | Target teammate (assign operations only)       | Required when type is `assign`, null otherwise |
| totalCount  | number   | Total items to process                         | Derived from targetIds length                |
| processedCount | number | Items processed so far                      | 0 to totalCount                              |
| results     | OperationResult[] | Per-ticket outcome details            | Populated as batches complete                |
| startedAt   | datetime | When processing began                          | Set on first batch dispatch                  |
| completedAt | datetime | When all batches finished                      | Set when status becomes `completed` or `failed` |

### OperationResult

Per-ticket outcome within a bulk operation.

| Field    | Type   | Description                                | Constraints                          |
|----------|--------|--------------------------------------------|--------------------------------------|
| ticketId | string | ID of the affected ticket                  | Required                             |
| status   | enum   | Outcome for this ticket                    | One of: `success`, `failed`          |
| error    | string | Failure reason (if status is `failed`)     | Null when status is `success`        |

### DeletedTicketSnapshot

Stored in the rollback undo stack for delete recovery.

| Field     | Type     | Description                              | Constraints                       |
|-----------|----------|------------------------------------------|-----------------------------------|
| ticket    | Ticket   | Full ticket state before deletion        | Deep copy, immutable              |
| deletedAt | datetime | When the delete occurred                 | Required                          |
| expiresAt | datetime | When the rollback option expires         | deletedAt + 30 seconds            |

## Relationships

- A **Ticket** has zero or one **Teammate** as assignee (via `assigneeId`)
- A **BulkOperation** targets one or more **Tickets** (via `targetIds`)
- A **BulkOperation** contains one **OperationResult** per target ticket
- A **DeletedTicketSnapshot** contains exactly one **Ticket** snapshot

## Selection Model

Selection is not persisted as an entity but tracked in application state:

- **Explicit mode**: A `Set<ticketId>` of individually selected ticket IDs
- **Select-all-matching mode**: A boolean flag indicating all tickets matching the current filter/sort criteria are selected; the set stores only explicit deselections in this mode
- Changing filters/sorts while in select-all-matching mode recomputes the matching set

## Filtering and Sorting

| Filter Field | Supported Operations          |
|-------------|-------------------------------|
| status      | Exact match, multi-select     |
| priority    | Exact match, multi-select     |
| assigneeId  | Exact match (including unassigned) |
| subject     | Text search (contains)        |

| Sort Field  | Directions       |
|-------------|-----------------|
| createdAt   | Ascending, Descending (default: desc) |
| priority    | Ascending, Descending |
| status      | Ascending, Descending |
