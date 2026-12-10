# Suggested commit order (Red → Green → Refactor)

Do these commits yourself, in order, so the history is genuinely yours. Copy a file in only when you reach its step.
Use a NEW repo, and make sure the first commit is dated after you received the assessment.

For every commit where AI helped, add the trailer (two blank lines before it):

    git commit -m "test: add failing tests for registration

    Used an AI assistant to draft the initial test cases.


    Co-authored-by: Claude <noreply@anthropic.com>"

| # | Type | What goes in |
|---|---|---|
| 1 | chore | backend scaffold: package.json, tsconfig, jest.config.js, .gitignore |
| 2 | test (red) | tests/helpers.ts + tests/auth.test.ts |
| 3 | feat (green) | db.ts, errors.ts, validation.ts, services/authService.ts, middleware.ts, minimal app.ts (auth routes) |
| 4 | test (red) | tests/events.test.ts |
| 5 | feat (green) | services/eventService.ts + event routes in app.ts |
| 6 | test (red) | tests/bookings.test.ts |
| 7 | feat (green) | services/bookingService.ts + booking routes |
| 8 | refactor | tidy names/comments, server.ts, seed.ts |
| 9 | feat | frontend scaffold (Vite, Tailwind, api.ts, auth) |
| 10 | feat | AuthPage, EventsPage + BookModal |
| 11 | feat | BookingsPage, AdminPage |
| 12 | docs | README, screenshots, TEST_REPORT.txt |

Also: put your AI chat exports in `prompts/` exactly as exported (do not edit or summarise).
