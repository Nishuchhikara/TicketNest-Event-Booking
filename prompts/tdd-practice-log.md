# TDD evidence — seat availability rule

This is a genuine, newly performed Red-Green-Refactor sequence for the small seat-availability rule added on 11 December 2026. It is not evidence that the entire original application was built test-first.

## Environment

- Node.js: v22.16.0
- Command: `node --experimental-strip-types --test tests/bookingRules.test.mjs`
- Working directory: `backend/`

## Red — failing tests first

- Commit: [5db0003](https://github.com/Nishuchhikara/TicketNest-Event-Booking/commit/5db00038077aa0f5cf10517a38810a166f39a198)
- Added: `tests/bookingRules.test.mjs`
- Test cases: exact capacity, over-capacity rejection, and booking when seats remain.
- Observed result: test run failed because `src/bookingRules.ts` did not exist yet (`ERR_MODULE_NOT_FOUND`). Exit code: 1.

## Green — minimum implementation

- Commit: [aee8a49](https://github.com/Nishuchhikara/TicketNest-Event-Booking/commit/aee8a49b06169cf0d0348f3d456c55323d4d4e93)
- Added: `src/bookingRules.ts` with `hasEnoughSeats`.
- Integrated the rule into `BookingService.book`.
- Added `npm run test:rules` for repeatable execution.
- Observed result: 3 tests passed, 0 failed.

## Refactor — clarify the booking guard

- Commit: [7fb965b](https://github.com/Nishuchhikara/TicketNest-Event-Booking/commit/7fb965be4461c36a5a86f8a48df5043e58fdcef5)
- Refactor: assign the event's remaining seats to the descriptive `availableSeats` local and use it for both the guard and error message.
- Observed result after refactor: 3 tests passed, 0 failed.

## Scope and limitations

This sequence verifies the extracted seat-capacity rule. It does not verify the complete Express/SQLite booking flow or the full backend test suite. The historical implementation's original development process remains undocumented; this new sequence must not be represented as its original history.
