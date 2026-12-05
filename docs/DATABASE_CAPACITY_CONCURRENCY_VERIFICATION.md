# Database Capacity Concurrency Verification

## Code that exists

`CourseBatch.reservedSeats` defaults to `0` and rejects negative values (`src/models/CourseBatch.ts`).

Approval of an application with a batch runs inside `session.withTransaction` (`src/features/applications/service.ts`):

1. The application is moved to APPROVED only from CONTACTED or IN_REVIEW, optionally matching `expectedRevision`.
2. The batch is updated with `reservedSeats: { $inc: 1 }` only when the course matches, the batch is not CANCELLED or COMPLETED, and `reservedSeats < capacity`. A null capacity is treated as unlimited.
3. If the conditional update matches nothing, the transaction throws and the approval does not commit.
4. If the server is not a replica set, approval throws `503 TRANSACTIONS_UNSUPPORTED`. There is no standalone fallback that increments the seat outside a transaction.

`npm test` covers the filter shape and the default value. That is not live concurrency evidence.

## Existing data

No database is configured, so this workspace cannot see whether any APPROVED applications already exist or whether `reservedSeats` has drifted. Reconciliation was not applied and counters were not set to zero.

`npm run db:reconcile-seats` compares each batch's `reservedSeats` with `count(status = APPROVED)` for that batch. It prints the batch reference and the two numbers. `--apply` updates a drifted counter only when the current value is unchanged and the database name is staging-safe. It refuses a production-like name.

## Live probe

`npm run db:capacity` is the required staging probe. It refuses to start without `MONGODB_URI`, and it refuses a database that is not staging-safe. On 5 December 2026 it exited 2:

```text
BLOCKED  MONGODB_URI is not configured.
```

The probe, once a staging database exists, will:

- create a published course and an OPEN batch with capacity 1
- create two IN_REVIEW applications
- approve them from separate processes
- require exactly one success, one conflict, `reservedSeats === 1`, one APPROVED application, and one approval audit
- retry the winner and expect rejection
- approve two applications on an unlimited batch
- reject approval into a CANCELLED batch
- reject `expectedRevision: 99`
- delete the probe course, batches, applications, and probe audit rows

## Status

Concurrent seat safety against MongoDB Atlas: **BLOCKED**.

Do not treat the application as overbooking-safe in production until this probe passes on the staging replica set and the same topology is used in production.
