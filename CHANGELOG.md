# Changelog

Version numbers are `APP_VERSION` in `config.js` and `CACHE` in `sw.js`. Keep them the same.

## 1.0.28
- **The bottom bar is docked.** The Home, Plan, Focus and More bar no longer floats: it is full width and stuck to the bottom edge, with a thin line along its top, in all four looks. The add button, the toast and the walking penguin moved up to sit above it. Tabs keep their full touch size.

## 1.0.27
- **Fourth look: Kintsugi lacquer.** Dark plum lacquer with gold hairlines. Gilda Display headings, Jost text and Red Hat Mono times. Buttons and selected states are outlined in gold instead of filled, the add button is a round gold ring, and the now marker is a gold line with a small glowing dot. A done to-do gets a gold seam across its box, like a mended crack. Nothing is orange. All four mock-up looks are now in the app.

## 1.0.26
- **Third look: Herbarium plate.** Pale green paper with ink and plum, square corners, double-rule frames on cards, Instrument Serif headings (italic on the page title), Libre Franklin text and JetBrains Mono times. The now marker is plum, a done to-do fills its box with a plum square, and nothing in it is orange. It sits beside Bench radio and Library lamp in the theme picker.

## 1.0.25
- **Polish.** In Library lamp, text that used the ribbon red (the Back link, "Open the full day", day numbers, "in 3 days") was hard to read on the dark green; it now uses a lighter rose (new `--accent-ink`). Buttons and the ribbon keep the true red. Event chips in the Month grid now end in an ellipsis instead of being cut off.

## 1.0.24
- **Second look: Library lamp.** A dark green-felt theme with parchment ink, EB Garamond headings, Source Serif 4 text and Cutive Mono times. 4px corners, letterpress headings, a red ribbon as the current-time marker, and a ribbon that drops into the box when a to-do is done. Nothing in it is orange.
- The theme picker is back in Settings and in the welcome steps, now with Bench radio and Library lamp. The browser bar colour follows the theme, and a saved Library lamp loads without a flash of the light look.

## 1.0.22
- **New look: Bench radio.** The four old themes (Cream, Blush, Night, Winter) are replaced by one: warm grey surfaces, recessed bezels, raised controls with a lit top edge and a dark bottom edge, a fine speckled grain, and three fonts (Schibsted Grotesk, Hanken Grotesk, DM Mono). To-do checks are flip toggles. The only orange anywhere is the pin that marks the current time on the Day view.
- Anyone who had picked an older theme is moved to Bench radio automatically. The theme picker is hidden in Settings and in the welcome steps while there is only one look.

## 1.0.21
- **Tap a date to peek.** In Month view, tapping a date now opens a small panel from the top. It lists the day's events (with times), to-dos (tick them right there) and special dates, then offers **+ Event**, **+ To-do** and **+ Special date** for that day, plus **Open the full day**. Close it with ✕, Escape or a tap outside.
- **The Week view is gone.** Plan now has Month and Day. Saved events and to-dos are unaffected.

## 1.0.20
- **Calm corner.** A quiet "Breathe for a moment" button under the timer on Focus (only when no session is running). It opens a full-screen breathing circle with box breathing, four seconds each for in, hold, out and hold. It runs until you tap Done (or press Escape). Silent, no vibration. It has its own **Calm corner** switch in Parts you use.

## 1.0.19
- **Editing an event on a phone works.** The editor opened and then closed straight away, because the phone's follow-up "click" after a tap landed on the dark area behind the sheet. A sheet now ignores taps on that area for the first moment after it opens.

## 1.0.18
- **Prajyot's phone can now find the shared planner.** The app used to ignore a planner file shared by someone whose Gmail it didn't know yet (his phone had Manaswini's Gmail box empty), so it only offered to create a new one. It now says "A planner was shared with you" with the owner's Gmail and a **Use it** button. It never uses a stranger's file without asking.

## 1.0.17
- **Tapping an event now always opens it.** Before, a tap that rested slightly long (about half a second), or a tap on the little handle at the bottom of the card, was taken for the start of a drag and did nothing. If the card did not move, it now opens the editor.

## 1.0.16
- **Google client ID is built in.** It is public (it is not the client secret), so the app now ships with it and neither phone has to type it. This fixes "Error 401: invalid_client / The OAuth client was not found", which comes from a mistyped ID. The built-in ID always wins over anything typed earlier. The Google client ID box disappears from Settings and the Welcome screens.

## 1.0.15
- **Shared lists** (More, then Shared lists, the third tile): name a list (Groceries, packing, movies), add items, tick them off. Ticked items drop to the bottom and stay until you press "Clear ticked". Both phones see and edit the same lists. Rename or delete a list with the pencil. It has its own switch in "Parts you use".

## 1.0.14
- **Parts you use** (More, then Settings): on/off switches for Habits, Journal and mood, Goals, Vision board, Weekend gratitude and the Walking penguin. A part you switch off disappears from the app on that phone; nothing is deleted and you can switch it back on. The choice is per phone (it is not shared), so you each see only what you use. The old penguin On/Off card moved into this list.

## 1.0.13
- **Repeating to-dos and events.** A small Repeat choice (Never, Daily, Weekly, Monthly) sits inside the to-do and event editors. Weekly lets you pick the weekdays. A repeating item is saved once and shows on every matching day; to-dos are ticked one day at a time. Tap a to-do's title in the Plan day view to edit it. Dragging a repeating event changes its time only.
- **Home is now a calm "Today".** One Today card with at most four things (events, open to-dos, habits not yet ticked) and "and N more" that opens the day. It does not appear when nothing is planned. Habits can be ticked from it.
- Your nearest special date is a slim card. "Coming up" is one folded line (only dates in the next 15 days) that opens when tapped, and is gone when there is nothing to list. The quote is one quiet line.

## 1.0.12
- More: Life planner and Weekend gratitude are now two icon tiles side by side with just the name underneath, instead of link-style rows.

## 1.0.11
- **Life planner** (More, then Life planner): Habits (daily ticks per person or shared, streaks, a 7-day strip), Journal and mood (one entry per person per day, both visible), Goals (steps and a progress bar) and a Vision board (photos shrunk to about 360 px, up to 12, plus up to 20 notes of words). Everything is shared between you both.
- **Weekend gratitude** (More, then Weekend gratitude): write one note per person per weekend. Notes are scrambled and sealed, and open together on the reveal date (default 31 December, changeable). It is a sealed envelope, not a bank vault.
- Ticking a habit, finishing a goal or sealing a note makes the penguin jump.
- Data now keeps collections it does not know about, so a phone on an older version can no longer wipe newer data. Update both phones together anyway.
- More has two new links; the old "Soon" rows for these two are gone. Budget tracker and Food log are still to come.

## 1.0.10
- Home, **Coming up** now lists only special dates in the next 15 days. Anything further away stays hidden but is not deleted, and shows up when it gets close. The big countdown at the top still shows the nearest date, however far away.

## 1.0.9
- **Import from Google Calendar** (Settings, and the empty Home screen). It reads your Birthdays calendar and any calendars you tick, looks 12 months ahead, shows a tick-list, and adds only what you confirm as special dates. Read-only: it can never change your calendar.
- Birthdays and contact anniversaries repeat every year. Dates already in the app are marked "Already added", so importing twice never duplicates.
- Needs the Google Calendar API switched on once and a one-time Calendar permission on each phone (see `GOOGLE_SETUP.md`). Sync still uses only the Drive permission.

## 1.0.8
- The app icon is now just the penguin on a transparent background (180, 192 and 512 px). The separate maskable icon was removed, since it needs a solid background.

## 1.0.7
- A small penguin now strolls back and forth just above the tab bar while the app is open. It pauses, waves now and then, and jumps when you tick a to-do or finish a focus session.
- It never blocks a tap, stays out of the way of the tab bar, and is skipped when the phone asks for reduced motion.
- New **Walking penguin** On/Off switch in More, then Settings. It is a per-phone setting.

## 1.0.6
- Step 5: icon maker page (`icons.html`), the four PNG icons, and the docs (`README.md`, `GOOGLE_SETUP.md`, `ARCHITECTURE.md`, `PROMPT_TEMPLATE.md`, this file).
- The Settings button that signs out of Google is now labelled **Sign out**.
- Tests that check icons, manifest, precache list, docs and matching version numbers.

## 1.0.5
- The Focus mushroom was redrawn from photos of the plush: rounder muted-pink cap with a seam and gathered edge, three stitched spots, upright cat ears, flat cream base.

## 1.0.4
- The Focus tab now shows a plush mushroom instead of the tomato.

## 1.0.3
- The **Today** button in Plan greys out when the view already shows today.
- Updates are more reliable: the service worker always re-checks with the server, and the app reloads once when a new version takes over, so a phone can no longer run new code with old styles.

## 1.0.2
- Plan screen: Month, Week and Day views with drag to move, resize handle, long-press drag on touch, to-dos under the Day view, special-date badges.
- Focus screen: Pomodoro timer with calming sounds, a progress ring that keeps running on other tabs, and a log with today and this-week totals for each person.
- Fixed the focus ring drawing and its label overlap.

## 1.0.1
- Welcome (4 steps) with the waving penguin, Home, More and Settings, editors for events, to-dos and special dates, and the app shell with tab bar and sync chip.
- Share with partner button in Settings.

## 1.0.0
- Foundations: themes and design layer, data store with last-writer-wins merge and tombstones, Google Drive sync, generated sounds, offline service worker, date helpers.
