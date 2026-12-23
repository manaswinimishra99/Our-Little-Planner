# Our Little Planner

A cosy, installable app for two people: a shared calendar, a day planner with to-dos, special dates with countdowns, and a Pomodoro focus timer with calming sounds. It runs in the phone browser and installs to the Home screen like an app.

- **No server, no build step, no accounts to run.** Plain HTML, CSS and JavaScript files in one folder, hosted free on GitHub Pages.
- **Your data stays yours.** It lives on each phone and in ONE shared file in your own Google Drive. Nothing is sent anywhere else, and there are no analytics.
- **Works offline.** Changes are saved on the phone and sync when you are back online.

## What is inside

| Tab | What it does |
|---|---|
| Home | Greeting, a message of the day, a big countdown to your next special date, and a "Coming up" list. |
| Plan | Month, Week and Day views. Tap a slot to add an event, drag to move it, drag the bottom handle to resize. To-dos live under the Day view. |
| Focus | Pick minutes and a calming sound, then start. The timer keeps running while you visit other tabs. A log shows today and this week for each of you. |
| More | Settings, backup and restore, theme, Google sync, and a list of what is coming next. |

## The files

Everything sits in ONE flat folder (no sub-folders) so uploading from a phone is easy.

- **Screens:** `app.js` (start-up, tabs, sync chip), `welcome.js`, `home.js`, `planner.js`, `pomodoro.js`, `more.js`, `settings.js`, `editors.js`
- **Helpers:** `store.js` (data), `sync.js` (Google Drive), `audio.js` (sounds), `dates.js`, `util.js`, `quotes.js`, `monster.js` (the mascots), `config.js`
- **App shell:** `index.html`, `styles.css`, `manifest.webmanifest`, `sw.js`
- **Icons:** `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, plus `icons.html` to remake them
- **Docs:** this file, `GOOGLE_SETUP.md`, `ARCHITECTURE.md`, `PROMPT_TEMPLATE.md`, `CHANGELOG.md`
- **Not needed online:** the `tests` folder and `progress.md`. Leave them out of the upload if you like.

## Publish it from your phone (GitHub Pages)

1. Create a free GitHub account and sign in (the browser works fine; so does the GitHub app).
2. Create a new **public** repository, for example `Our-Little-Planner`. Public is fine: the repository holds only the app, never your plans. Your plans live in your Drive.
3. Tap **Add file, then Upload files**. Choose every file from the list above (all the `.js`, `.css`, `.html`, `.png`, `.webmanifest` and `.md` files). Commit.
4. Open **Settings, then Pages**. Under "Build and deployment" choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
5. Wait a minute or two. Your address is `https://YOUR-USERNAME.github.io/Our-Little-Planner/`. Capital letters matter, so type it exactly as GitHub shows it.
6. Open the address on each phone and **add it to the Home screen**:
   - Android (Chrome): menu, then **Add to Home screen** or **Install app**.
   - iPhone (Safari): **Share**, then **Add to Home Screen**.

## First run (do this on both phones)

1. Welcome: tap **Let's begin**.
2. Pick who is holding this phone. Nothing is pre-selected.
3. Choose a theme and, if you like, add both Gmail addresses (they are only used to find and share the data file).
4. Link Google. Follow `GOOGLE_SETUP.md` once to get a client ID, paste it in, and tap **Connect Google**. You can skip and do it later from **More**.
5. The **first** person to connect is asked "Are you the first to set this up?". Say **Yes** and the app creates the shared file in that person's Drive and shares it with the other Gmail. The second person connects and the same file is found automatically.

## Updating the app

1. Upload the changed files to the repository (the same names replace the old ones).
2. **Bump the version in two places, together:** `APP_VERSION` in `config.js` and `CACHE` in `sw.js` (for example `1.0.6` and `olp-1.0.6`). Add a line to `CHANGELOG.md`.
3. On each phone, close the app fully and open it. The app notices the new version, reloads once by itself, and then shows the new look. If something still looks old, close it fully and open it once more.

## Backups

**More, then Your data** has **Download backup (JSON)** and **Restore backup**. Restore only brings back what is in the file; anything you added since is kept. **Reset this phone** clears this phone only (your Drive copy is not touched) and asks first.

## If something looks wrong

| What you see | What to do |
|---|---|
| Page not found (404) | The Pages setting is not on yet, or the address has the wrong capital letters. Re-check step 4 and 5 above. |
| Old design after an update | Close the app fully and open it twice. Check both version numbers were bumped. |
| Chip says **Reconnect** | Tap it to sign in again. This is normal about once an hour or after a long break. |
| Chip says **Local only** | No client ID is saved. Add one in **More** (see `GOOGLE_SETUP.md`). |
| "Google hasn't verified this app" | Expected for a private app. Tap **Advanced**, then **Go to (app name)**. Both Gmail addresses must be listed as test users. |
| Pop-up was blocked | Allow pop-ups for the site, then tap the chip again. |
| Other person's changes do not show | Both of you must be connected, and both Gmail addresses saved in **More**. Tap the chip to sync now. |

## For tinkerers: running the checks

With Python and Node installed, from the folder: `python3 -m pytest tests` (browser tests, needs `pip install pytest playwright` and `playwright install chromium`) and `node --test tests/*.mjs` (logic tests). To try the app on a computer, run `python3 -m http.server` in the folder and open `http://localhost:8000`.

## Privacy in one paragraph

The app talks only to Google (sign-in and your Drive) and loads three fonts from Google Fonts. It asks for the Drive permission so that two different Google accounts can share one file. It never reads your other Drive files. Anyone with your Gmail password could open your plans, so keep that safe.

Made with love for two.
