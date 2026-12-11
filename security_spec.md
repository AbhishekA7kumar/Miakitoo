# Security Specification & Payload-First TDD

## 1. Data Invariants
- A `UserWorkspace` document at `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId`. No PII (email, phone) is stored in this document.
- Every `Agent` document at `/agents/{agentId}` must have `ownerId == request.auth.uid`, valid `id == agentId`, valid status (`Online` or `Paused`), bounded string lengths, and bounded `tone` numeric fields (`0..100`).
- Every `AgentActivity` and `AgentReport` document in `/agents/{agentId}/activities/{activityId}` and `/agents/{agentId}/reports/{reportId}` must reference an existing parent agent via `exists()`/`get()` whose `ownerId == request.auth.uid`, and must match `agentId` and `ownerId == request.auth.uid`.
- `createdAt` and `ownerId` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read/write to `/agents/{id}` -> DENIED.
2. Creating `/agents/{id}` with `ownerId` belonging to another UID -> DENIED.
3. Creating `/agents/{id}` with oversized `name` (> 80 chars) or `instructions` (> 4000 chars) -> DENIED.
4. Creating `/agents/{id}` with a ghost field `isAdmin: true` -> DENIED (`hasOnly` check).
5. Creating `/agents/{id}` with invalid document ID containing spaces or > 128 chars -> DENIED (`isValidId`).
6. Updating `/agents/{id}` to change `ownerId` or `createdAt` -> DENIED.
7. Updating `/agents/{id}` with client-forged `updatedAt` != `request.time` -> DENIED.
8. Listing `/agents` without scoping to `ownerId == request.auth.uid` -> DENIED (`allow list` checks `resource.data.ownerId == request.auth.uid`).
9. Creating `/agents/{agentId}/activities/{actId}` where parent `/agents/{agentId}` belongs to another user -> DENIED (Master Gate `get()`).
10. Creating `/agents/{agentId}/activities/{actId}` with unbounded `transcript` list (> 50 items) -> DENIED.
11. Reading `/users/{otherUserId}` when authenticated as `userA` -> DENIED.
12. Deleting another user's `/agents/{agentId}` -> DENIED.
