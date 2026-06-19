# API Contracts: Bulk Actions Data Table

**Date**: 2026-06-17 | **Plan**: [plan.md](../plan.md)

These contracts define the interface between the React UI and the mock API service layer. All endpoints are implemented as async JavaScript functions (not HTTP endpoints) that simulate network behavior with configurable delays and failure injection.

## GET Tickets (Paginated)

**Function**: `fetchTickets(params)`

**Parameters**:

| Param    | Type     | Required | Description                                        |
|----------|----------|----------|----------------------------------------------------|
| page     | number   | Yes      | Page number (1-based)                              |
| pageSize | number   | No       | Items per page (default: 25)                       |
| filters  | object   | No       | Filter criteria (status, priority, assigneeId, search) |
| sortBy   | string   | No       | Field to sort by (default: `createdAt`)            |
| sortDir  | string   | No       | `asc` or `desc` (default: `desc`)                  |

**Response**:

```json
{
  "tickets": [ /* array of Ticket objects */ ],
  "totalCount": 237,
  "page": 1,
  "pageSize": 25,
  "totalPages": 10
}
```

**Behavior**: Simulated delay 200-500ms. No failure injection on reads.

---

## POST Bulk Archive

**Function**: `bulkArchive(ticketIds)`

**Parameters**:

| Param     | Type     | Required | Description                   |
|-----------|----------|----------|-------------------------------|
| ticketIds | string[] | Yes      | IDs of tickets to archive     |

**Response**:

```json
{
  "operationId": "op-001",
  "results": [
    { "ticketId": "TKT-0001", "status": "success", "error": null },
    { "ticketId": "TKT-0002", "status": "failed", "error": "Server timeout" }
  ],
  "summary": {
    "total": 2,
    "succeeded": 1,
    "failed": 1
  }
}
```

**Behavior**: Simulated delay 300-800ms per batch. ~15% per-item failure rate. Items with status `archived` return error "Already archived."

---

## POST Bulk Assign

**Function**: `bulkAssign(ticketIds, assigneeId)`

**Parameters**:

| Param      | Type     | Required | Description                       |
|------------|----------|----------|-----------------------------------|
| ticketIds  | string[] | Yes      | IDs of tickets to reassign        |
| assigneeId | string   | Yes      | ID of the teammate to assign to   |

**Response**: Same structure as Bulk Archive response.

**Behavior**: Simulated delay 300-800ms per batch. ~15% per-item failure rate. Validates `assigneeId` exists — returns error "Unknown assignee" if invalid.

---

## POST Bulk Delete

**Function**: `bulkDelete(ticketIds)`

**Parameters**:

| Param     | Type     | Required | Description                  |
|-----------|----------|----------|------------------------------|
| ticketIds | string[] | Yes      | IDs of tickets to delete     |

**Response**: Same structure as Bulk Archive response, plus a rollback token:

```json
{
  "operationId": "op-003",
  "rollbackToken": "rb-abc123",
  "rollbackExpiresAt": "2026-06-17T14:30:30Z",
  "results": [ /* ... */ ],
  "summary": { /* ... */ }
}
```

**Behavior**: Simulated delay 300-800ms per batch. ~15% per-item failure rate. Successfully deleted tickets are soft-deleted (retained for rollback).

---

## POST Rollback Delete

**Function**: `rollbackDelete(rollbackToken)`

**Parameters**:

| Param         | Type   | Required | Description                              |
|---------------|--------|----------|------------------------------------------|
| rollbackToken | string | Yes      | Token from the bulk delete response      |

**Response**:

```json
{
  "restored": ["TKT-0001", "TKT-0003"],
  "failed": [
    { "ticketId": "TKT-0002", "error": "Rollback expired" }
  ],
  "summary": {
    "total": 3,
    "restored": 2,
    "failed": 1
  }
}
```

**Behavior**: Simulated delay 200-500ms. Fails if rollback token is expired (30-second window). No random failure injection on rollbacks.

---

## GET Teammates

**Function**: `fetchTeammates()`

**Parameters**: None

**Response**:

```json
{
  "teammates": [
    { "id": "tm-001", "name": "Alice Chen", "email": "alice@support.co", "avatar": null },
    { "id": "tm-002", "name": "Bob Martinez", "email": "bob@support.co", "avatar": null }
  ]
}
```

**Behavior**: Simulated delay 100-200ms. No failure injection. Returns 6-8 static teammates.

---

## Batch Processing Contract

For all bulk operations, when `ticketIds.length > 20`, the client-side batch processor splits the work:

| Param        | Value | Description                                    |
|-------------|-------|------------------------------------------------|
| batchSize   | 20    | Max items per API call                         |
| concurrency | 1     | Sequential batch execution                     |
| onProgress  | callback | Called after each batch with cumulative results |

**Progress callback shape**:

```json
{
  "completedBatches": 3,
  "totalBatches": 10,
  "processedCount": 60,
  "totalCount": 200,
  "results": [ /* cumulative OperationResult array */ ]
}
```

## Error Reasons

The mock API randomly selects from these failure reasons:

| Error Message                  | When Applied           |
|-------------------------------|------------------------|
| `"Server timeout"`           | Any operation          |
| `"Conflict: ticket locked"`  | Any operation          |
| `"Internal server error"`    | Any operation          |
| `"Already archived"`         | Archive only (deterministic) |
| `"Unknown assignee"`         | Assign only (deterministic, invalid ID) |
| `"Rollback expired"`         | Rollback only (deterministic, past window) |
