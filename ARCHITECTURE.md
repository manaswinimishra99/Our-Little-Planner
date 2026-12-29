# How Our Little Planner works

For anyone (or any AI) who needs to change the app safely.

## Rules the code lives by

- Plain HTML, CSS and ES modules in ONE flat folder. All imports look like `./store.js`.
- No build step, no npm packages at run time, no API keys, no framework.
- The only outside things: Google sign-in (`https://accounts.google.com/gsi/client`), the Google Drive API, and Google Fonts CSS.
- Every screen is a module that exports `mount(root)` and returns `{ update(), destroy() }`.

## Files and jobs

| File | Job |
|---|---|
| `index.html` | Page shell, font link, early theme script, loads `app.js`. |
| `app.js` | Start-up. Applies the theme, shows Welcome on first run, builds the top bar, tab bar and sync chip, routes `#/home #/plan #/focus #/more`, resumes a running timer, registers the service worker. |
| `store.js` | The one data store (see below). |
| `sync.js` | Google sign-in and Drive sync. |
| `welcome.js`, `home.js`, `planner.js`, `pomodoro.js`, `more.js`, `settings.js` | Screens. |
| `editors.js` | Bottom-sheet editors for events, to-dos and special dates, plus the Add menu. |
| `audio.js` | Calming sounds made with the Web Audio API, plus the end-of-session chime. No audio files. |
| `dates.js` | Local-date helpers. Dates are `YYYY-MM-DD` strings, times are minutes after midnight. |
| `util.js` | `h()` element builder, toast, bottom sheet, confirm sheet, `canon()` stable stringify. |
| `monster.js` | Mascots as SVG strings: the penguin (`monster`, waves on Welcome), the mushroom (`mushroom`, Focus tab), and four nav icons. |
| `quotes.js` | 40 warm one-liners, picked by day of year. |
| `life.js`, `habits.js`, `journal.js`, `goals.js`, `board.js` | Life planner. `life.js` is the shell with four sections; each section subscribes to the store and redraws itself, and skips a redraw while you are typing. |
| `gratitude.js`, `vault.js` | Weekend gratitude. `vault.js` seals a note with AES-GCM, key from PBKDF2 over the reveal date plus a random salt; `openNote` refuses before the date. A sealed envelope, not a vault. |
| `lifepure.js`, `uikit.js` | Pure logic (streaks, goal progress, weekend and reveal dates, picture sizing) and small shared UI helpers. |
| `calpure.js`, `calimport.js` | Calendar import. `calpure.js` is pure (turns Google events into special dates, removes duplicates, picks the 12-month window). `calimport.js` asks for a read-only Calendar token through `sync.requestScopeToken` (separate from the Drive sync token, never saved), lists calendars, shows the tick-list and adds countdowns with a `gcalId` so repeat imports skip them. |
| `repeatpure.js`, `todaypure.js` | Pure logic for repeating items (`occursOn`, `donePatch`, `repeatLabel`; fields `repeat`, `repDays`, `doneDates` on a task or event) and for what Home's Today card shows (`todayPlan`, capped at 4). |
| `listpure.js`, `lists.js` | Shared lists: pure ordering/counting, and the screen. Collections `lists` (title) and `listItems` (`listId`, `text`, `done`, `added`); one record per item so two phones adding at once never clash. |
| breathpure.js, calm.js | Box breathing timing (pure) and the full-screen Calm corner opened from Focus |
| peek.js | The Month-view day peek: a top sheet with the day's items and add buttons |
| `partspure.js` | The "Parts you use" list and `isOn`/`partPatch`. Stored per phone in `meta.parts` (a part is off only when exactly `false`); the penguin keeps `meta.walker`. |
| `walker.js` | The walking penguin above the tab bar. Pure helpers `nextTarget` and `pickAction`; `startWalker()` builds it; `celebrate()` fires the `olp-celebrate` event that makes it jump. Per-phone switch is `meta.walker` (on unless set to `false`). Off when the phone asks for reduced motion. |
| `config.js` | `APP_VERSION`, `DEFAULT_CLIENT_ID`, `DATA_SCHEMA`, file and storage names, themes. |
| `sw.js` | Offline support (see below). |

## Data model (`DATA_SCHEMA = 1`)

One JSON document:

```
{ schema,
  people:     { manaswini:{name,email,updatedAt}, prajyot:{...} },
  events:     { id:{id,title,date,start,end,who,notes,updatedAt,deleted} },
  tasks:      { id:{id,title,date,done,who,updatedAt,deleted} },
  countdowns: { id:{id,title,date,kind:'anniversary'|'birthday'|'other',yearly,updatedAt,deleted} },
  focus:      { id:{id,who,minutes,plannedMinutes,startedAt,endedAt,completed,updatedAt} } }
```

`who` is `manaswini`, `prajyot` or `both`. Deleting writes a **tombstone** `{id,deleted:true,updatedAt}` so a delete wins over an old copy on the other phone.

**Per-phone settings** (never uploaded) live in `localStorage` under `olp.meta`: `me`, `theme`, `clientId`, `fileId`, `email`, `lastSync`, `welcomed`, `deviceId`. The data copy is `olp.data`. The running timer is `olp.timer`. The short-lived Google token is in `sessionStorage`.

## Store rules (`store.js`)

- `upsert` stamps `updatedAt = max(now, old + 1)` so edits always move forward even if a clock runs fast.
- Saving is debounced by 150 ms and flushed when the page hides.
- `subscribe(fn)` is called with `'local'` (you changed something), `'remote'` (a sync changed something) or `'meta'`.
- **Merge** (`merge`, `importBackup`): per record, the higher `updatedAt` wins. On a tie the one with the larger canonical JSON wins, so both phones pick the same winner. A file with a newer `schema` is refused. `importBackup` brings back what is in the file and keeps anything added since.

## Sync (`sync.js`)

1. Sign-in uses the Google Identity Services **token** flow with scope `openid email profile https://www.googleapis.com/auth/drive`. The token lives in memory and `sessionStorage` with an expiry. `prompt: ''` asks for consent only the first time.
2. `syncNow()`: find the file `our-planner-data.json` (oldest match, owned by you or by one of the two saved Gmails), download it, merge, then upload ONLY if the merged JSON differs from what was downloaded.
3. No file found: status `no-file`. If the user confirms "first to set this up", `syncNow({create:true})` makes the file (multipart upload) and shares it with the partner's Gmail without sending an email.
4. Automatic sync: 4 seconds after a local change, when the page becomes visible, when the phone comes back online, and every 60 seconds while visible.
5. Errors: 401 clears the token (status `needs-auth`, chip "Reconnect"); 403 or 404 clears the saved file id.
6. Statuses: `off`, `idle`, `syncing`, `needs-auth`, `no-file`, `error`. The chip shows Synced, Syncing..., Reconnect, Set up sync or Local only.

## Screens and re-drawing

- The store calls the active screen's `update()` after changes. Screens never redraw while you are typing in one of their inputs; the planner refreshes only the parts that are safe, and the to-do box is never touched.
- The planner never redraws during a drag. Remote changes wait until you let go.
- The planner (`planner.js`) keeps the pure maths (`layoutLanes`, `monthGrid`, `specialsOn`, `snapMinutes`, `shift`, `rangeTitle`, `isCurrent`) at the top, so it can be tested without a browser.
- **Timer engine** (`pomodoro.js`) lives at module level, outside `mount`, so it keeps running on other tabs. It stores `endsAt` timestamps (not counters), so throttling and reloads stay accurate. `resumeEngine()` is called at start-up.
- The entrance animation class is added to `#app` on a route change and removed after about 900 ms, so re-renders never replay it.

## Offline and updates (`sw.js`)

- Precaches the app shell. Same-origin GET requests: stale-while-revalidate, always re-checking with the server. Google Fonts: cache first. **Everything else cross-origin (Google sign-in, Drive) is never touched.**
- `CACHE` (in `sw.js`) and `APP_VERSION` (in `config.js`) are bumped together on every update. When a new worker takes over, `app.js` reloads the page once.
- `notificationclick` focuses the app on the Focus tab.

## Design system (`styles.css`)

- Four themes through CSS variables on `html[data-theme]`: cream, blush, night, winter (with soft CSS snow).
- Fraunces for headings and big numbers, Quicksand for body text, Caveat for the message of the day.
- The themed glow gradients and the paper-grain overlay are on `body`, not `html`.
- `prefers-reduced-motion` switches animations off.

## Tests

- `tests/*.test.mjs` run with `node --test` (pure logic).
- `tests/test_*.py` run with `pytest` and Playwright in headless Chromium at 390 px wide. Google sign-in and fonts are stubbed. `test_pwa_files.py` checks icons, manifest, precache list and that version numbers agree.

## Known limits

- Real Google sign-in, Drive sync, notifications and sound are not covered by the automated tests; check them on a phone after a change.
- Only two people. Events are single-day. The file holds everything, so a very long history will make it grow slowly.

## Roadmap

Planned, not built yet:

1. **Budget tracker:** INR, shared and personal wallets, monthly category limits.
2. **Food log:** breakfast, lunch, dinner, snacks, water, favourites, offline food list.
3. **Android app:** a wrapper with a walking-mascot overlay and NFC tap-to-share.

Built since the first release: Google Calendar import (1.0.9), Life planner and Weekend gratitude (1.0.11). Their data lives in the collections `habits`, `habitLogs` (id is `habit|date|person`), `journal` (id `person|date`), `goals`, `board`, `gratitude` (id `person|saturday`) and `prefs`. The store keeps any collection it does not recognise, so an older phone never deletes newer data.

Keep the code ready for these: new collections go into the same JSON document with their own `updatedAt` and tombstones, and a bump of `DATA_SCHEMA` only when old copies could not read the new shape.


## Look (1.0.22, Library lamp added in 1.0.23)
Four themes live in `config.js` (Kintsugi lacquer added in 1.0.27 the same way) (Herbarium plate added in 1.0.26 as a `[data-theme=herbarium]` block like Library lamp) (`THEMES`, `THEME_NAMES`, `THEME_COLORS`, `normTheme`, `showTheme`). `showTheme(t)` sets `data-theme` and the `theme-color` meta; `index.html` runs a tiny early script so a saved Library lamp paints dark immediately. Library lamp is the `[data-theme=library]` block at the end of styles.css: it redefines the variables and overrides the Bench radio rules (bezels become 1px inset frames, flip toggles become ribbon checks, the time pin becomes a notched ribbon).

### Bench radio details
One theme, `bench` (Bench radio). Tokens live at the top of `styles.css` (`--bg --surface --ink --accent --pin --line --hi --bezel --danger --r --r-ctl --f-*`). `--accent` is ink on purpose: orange (`--pin`) is reserved for the current-time pin (`.now`). The component skin is the last block of `styles.css`. `config.js` `normTheme()` maps any older saved theme to `bench`; adding a second theme later only needs a new `[data-theme=...]` token block, a name in `THEMES`, and the picker will reappear.

## Ruled scale on Home (1.0.24)
`scalepure.js` `scaleRows(events, nowMin)` returns today's timed events sorted by start, each marked `past`, `live` or `next`, with one `{kind:'now'}` row inserted before the first `next` event (events without an end count as one hour; all-day events are left out). `home.js` renders it as `.ruler` inside the Today card and re-renders every 60 seconds.
