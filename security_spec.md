# FinCraft Security Specification (Phase 0)

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated user whose `request.auth.uid == userId`, and writes require `request.auth.token.email_verified == true`.
2. Every subcollection document (`wallets`, `categories`, `transactions`, `goals`, `tutorMessages`) under `/users/{userId}` must belong to an existing (or atomically created via `existsAfter`) `UserProfile` document and must have `ownerId == request.auth.uid == userId`.
3. No user can read, list, modify, or delete another user's profile, PII (`email`), wallets, categories, transactions, savings goals, or tutor messages.
4. All string fields enforce explicit `.size()` bounds; all IDs match `^[a-zA-Z0-9_\-]+$`; all currency codes match `^[A-Z]{3}$`.
5. Timestamps (`createdAt`, `updatedAt`) must equal `request.time`, and `createdAt` plus ownership keys (`uid`, `ownerId`) are immutable after creation.
6. Updates strictly enumerate modifiable fields using `affectedKeys().hasOnly(...)` inside action-based branches, always gated by `isValid[Entity](incoming())`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Cross-user profile read/write: `uid` does not match `request.auth.uid` -> PERMISSION_DENIED.
2. Unverified email write: `request.auth.token.email_verified == false` -> PERMISSION_DENIED.
3. Shadow ghost field on profile create: `{ ..., isAdmin: true }` -> PERMISSION_DENIED.
4. Shadow ghost field on transaction update: `{ amount: 500, updatedAt: ..., hacked: true }` -> PERMISSION_DENIED.
5. Resource poisoning on document ID: `transactionId` > 128 chars or containing invalid symbols -> PERMISSION_DENIED.
6. Type poisoning on update: `monthlyBudget: "unlimited"` instead of number -> PERMISSION_DENIED.
7. Forged ownerId in transaction create: `ownerId: "victim_uid"` under caller's path -> PERMISSION_DENIED.
8. Mutating immutable `createdAt` or `ownerId` during update -> PERMISSION_DENIED.
9. Client-forged future timestamp on `createdAt` or `updatedAt` (not `request.time`) -> PERMISSION_DENIED.
10. Unbounded array injection into `completedLessons` (> 20 items or non-string item) -> PERMISSION_DENIED.
11. Negative or zero transaction amount (`amount: -100` or `amount: 0`) -> PERMISSION_DENIED.
12. Invalid currency code or date format (`currency: "BTC12"`, `date: "not-a-date"`) -> PERMISSION_DENIED.
