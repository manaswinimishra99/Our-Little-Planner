# Changelog

Version numbers are `APP_VERSION` in `config.js` and `CACHE` in `sw.js`. Keep them the same.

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
