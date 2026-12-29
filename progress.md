# SDD ledger — plan: /home/claude/docs/superpowers/plans/2026-12-23-step3-app-shell-and-screens.md
Pre-flight: T1 editors produces open*Editor -> consumed by T2 home (openCountdownEditor) and T5 app (none): signatures match. T3 settings produces mount -> T3 more consumes: ok. T4 welcome mount(root,{onDone}) -> T5 app consumes: ok.
Ruling: no subagent scripts (task-start/task-done) used; ledger kept by hand; repo created locally at /home/claude/olp on branch step3-app-shell — cheap equivalent, cost if wrong: none.
Ruling: util.confirmSheet resolved only after the sheet was removed (220ms), so a delete looked unfinished right after the click; changed it to resolve on click and added an onClose hook to sheet() — cost if wrong: none, old callers still work.
Task 1: complete (tests: pytest tests/test_editors.py -> 7 passed)
Ruling: home.js does not add the entrance class itself (plan has app.js add it on route change only) — cost if wrong: none.
Task 2: complete (tests: node --test home_logic 7 pass; pytest test_home.py 6 passed)
Ruling: settings status label derives from meta.clientId + sync status (Local only / Reconnect needed / Synced) because sync status stays off until startAuto runs — cost if wrong: label wording only.
Task 3: complete (tests: pytest tests -> all passed incl. test_settings 8)
Ruling: Welcome Connect saves the client ID, marks welcomed and calls sync.connect() inside the same tap so the Google pop-up is not blocked; if sign-in fails the chip shows Reconnect — cost if wrong: user retries from More.
Ruling: added Share with partner button to Settings (in original prompt, missing from my first Task 3 pass).
Task 4: complete (tests: pytest tests -> all passed incl. test_welcome 6)
Ruling: app.js lazy-imports planner.js/pomodoro.js and shows a "This part arrives in Step 4" placeholder when they are missing — cost if wrong: none after Step 4.
Ruling: monster()/icons are SVG strings, so all screens inject them with h(..., {html}); regression tests added for welcome and settings.
Task 5: complete (tests: pytest tests -> 40 passed, run twice)
Task 6: complete (visual check vs Figma at 390px in 4 themes, no horizontal scroll; version 1.0.1; pytest 40 passed; node 7 passed)
Final review: self-review (no subagent tool)
Final: minor (deferred): statusLabel "Set up sync" branch is effectively unreachable
Final: minor (deferred): Welcome Connect starts sign-in in the same tap that unmounts Welcome; not testable without real Google
Final: minor (deferred): no Back button on Welcome step 1 (by design)
Step 4: planner.js, pomodoro.js; app.js resumes the timer at start; version 1.0.2; pytest 68 passed, node 20 passed
Ruling: tapping an empty slot floors to the 30-min slot (10:10 -> 10:00); drag snaps 15, resize min 15 min
Ruling: Focus custom-minutes box is the single source of truth for duration; preset chips fill it in
Ruling: to-do add/toggle/delete refresh their own list so they work even when the screen is not subscribed
Step 5: icons.html + 4 PNGs rendered headlessly from it, 5 docs, Sign out label, v1.0.6; pytest 76 passed, node 21 passed
Ruling: icons are delivered pre-made (rendered from icons.html) as well as the generator page, so there is no manual step
Ruling: README says public repo (Pages on free plan needs public; repo holds no personal data)
Walker: walker.js + On/Off in Settings + jump on to-do/focus done, v1.0.7; pytest 83 passed, node 23 passed
Icons: transparent penguin only, maskable removed, v1.0.8
Calendar import: calpure.js, calimport.js, requestScopeToken, Settings+Home buttons, GOOGLE_SETUP, v1.0.9; pytest 94, node 31
Home: Coming up limited to 15 days, v1.0.10; pytest 96, node 32
Life planner (habits, journal, goals, board) + Weekend gratitude (sealed notes), More sub-routes, store keeps unknown collections, v1.0.11; pytest 120, node 47
More: Together tiles side by side, v1.0.12; pytest 121
Repeat + Today: repeatpure.js, todaypure.js, Repeat in editors, planner uses occurrences, Home Today card, v1.0.13
Ruling: a repeating item is stored once and days are computed (no copies); done-state per day in doneDates
Ruling: dragging a repeating event changes its time only, so the series keeps its days — cost: cannot move one occurrence
Ruling: editing or deleting a repeating item changes the whole series (asked before delete) — cost: no 'this one only' yet
Ruling: weekly with no days chosen uses the start date's weekday; no end date ('never ends') — cost: cannot stop a series except by deleting
Ruling: Coming up is folded to one line and hidden when empty; the + Add chip left Home (Plan + menu still adds special dates)
Parts you use: partspure.js, switches in Settings, Life tabs and More tiles follow them, v1.0.14; pytest 139, node 66
Ruling: Parts you use is per phone (meta, never uploaded) — cost: each of you switches separately; shared hiding would need a synced pref
Ruling: the penguin On/Off card became a switch in Parts you use (same meta.walker); Sunday reset switch will be added when that part is built
Shared lists: listpure.js, lists.js, collections lists+listItems, third More tile, Parts switch, v1.0.15
Ruling: answers from Manaswini: simple checklists (no 'who added'); ticked items stay with a Clear ticked button
Ruling: items are separate records (not an array in the list) so concurrent adds merge; deleting a list deletes its items
Bug caught by tests: typing guard also matched the tick box, so ticks did not redraw; user taps now always redraw, only incoming sync waits while typing
Fix: invalid_client on Prajyot's phone -> client ID built into config.js (v1.0.16), built-in wins over saved meta.clientId
Ruling: hard-coded the client ID (public, not the secret) — cost: changing to a new Google client needs a config.js edit and re-upload
Test setup: tests/harness.py serves config.js with the ID blanked so older tests still see 'Local only'
Fix: event tap did nothing after a slow press or grip tap (planner.js onUp) -> opens editor when nothing moved (v1.0.17); 3 tests, 2 RED first
Fix: partner phone ignored a file shared by an unknown owner email (sync.js findFile) -> syncpure.chooseFile + 'A planner was shared with you' prompt (v1.0.18); node + 2 browser tests RED first
Ruling: never auto-use a shared file from an unknown owner; ask first
Fix: sheet opened by a real touch tap closed itself (ghost click on backdrop) -> util.sheet ignores backdrop clicks for 400ms (v1.0.19); real-touch test RED first
1.0.20 Calm corner: breathpure.js (4 node tests), calm.js, Focus button, 'calm' part switch; 6 browser tests, 3 RED without button
Ruling: box 4-4-4-4, Breathe button on Focus idle only, until Done, silent (all chosen by user)
1.0.21: day peek (peek.js, util.sheet {top}), Week view removed; tests RED first (week tab, peek x9 incl. real touch)
Ruling: peek reuses util.sheet so the ghost-click guard and Escape/close come free; editors return to Month, not back to the peek
Ruling: old test 'tap day opens Day view' replaced; drag-across-days test deleted with Week
1.0.22: Bench radio theme replaces Cream/Blush/Night/Winter (user: 'Replace all four', 'Full look'); tests RED first (theme_logic x2, test_theme_bench x10)
Ruling: --accent is ink, orange only as --pin on .now (design rule: single orange indicator)
Ruling: theme picker hidden while THEMES has one entry; welcome step 3 retitled 'Your Gmail addresses'
Ruling: Home keeps its Today card layout, ruled-scale timeline on Home is not part of this version
Ruling: removed Caveat handwriting font and winter snow; quotes and board words use Hanken Grotesk
- 1.0.24 Ruling: timed events render on the Home ruler and the four-item cap now covers only to-dos and habits (all-day events stay in the capped list) — keeps a busy day from hiding tasks — if wrong, a day with many events pushes the card tall (events are uncapped).
- 1.0.24 Ruling: ruler is a vertical list, not a horizontal hour scale — fits a 390px phone and gives 48px tap rows — if wrong, switch to the hour-scale from the mockup.
- 1.0.24 Ruling: the pin colour comes from --pin (orange in Bench radio, ribbon red in Library lamp), so the orange-only-for-time rule holds.
