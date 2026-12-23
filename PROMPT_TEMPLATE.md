# How to ask an AI for changes

Copy the template below, fill the bracketed parts, and attach only the files that matter. Smaller, clearer asks give better results.

## The template

```
I have a small installable app called "Our Little Planner" for two people.
It is plain HTML, CSS and JavaScript modules in ONE flat folder, hosted on
GitHub Pages. No build step, no npm, no backend, no API keys. The only
outside things allowed are Google sign-in and Google Fonts.

I tested on: [Android Chrome / iPhone Safari / laptop browser].
I have attached: [list the files, e.g. planner.js, styles.css].
Please also read ARCHITECTURE.md (attached) before you change anything.

WHAT I WANT
[One thing per message. Say what you want to see or do, in plain words.
Example: "In the Day view, show a small tick next to finished to-dos."]

WHAT I SEE NOW
[Describe it or attach a screenshot. Say which phone or browser.]

RULES
- Keep every file in the same folder and keep imports like "./store.js".
- Do not add libraries, frameworks, a build step or a backend.
- Every screen keeps the contract: export mount(root) returning
  { update(), destroy() }.
- Give me COMPLETE files, not snippets.
- Bump APP_VERSION in config.js and CACHE in sw.js together, and add a line
  to CHANGELOG.md.
- Tell me exactly which files to upload.
- Do not change anything I did not ask for. Ask me before assuming.

CHECK
Run the tests if you can, and tell me what you tested and what I should test
on my phone.
```

## Tips that save time

- **Ask for one change at a time.** Then test it on your phone before the next.
- **Say where you looked.** "On the Plan tab, Day view" is better than "the calendar".
- **Attach a screenshot** whenever the problem is how something looks.
- **Name the files you want touched** when you know them; otherwise ask the AI to list which files it needs.
- **Update the docs together.** If the change alters how the app works, ask for `ARCHITECTURE.md` and `CHANGELOG.md` to be updated in the same reply.
- **Never share secrets.** You may share the client ID if needed; never paste passwords or tokens.

## Mini examples

- "Make the Home countdown card show the date in words under the number. Files to touch: home.js and styles.css."
- "On the Focus tab, add a 90 minute preset chip. Keep the custom minutes box. Update the tests that count the chips."
- "Add a fifth theme called 'forest' (deep green and warm cream) to the theme chips, the Welcome picker and styles.css."

## Cautions for bigger changes

- **Changing the data shape** (new fields are fine, renaming or removing fields is not) can break the other phone. Ask the AI to keep old files readable and only bump `DATA_SCHEMA` if it must.
- **Changing the Google client ID or scopes** means both phones must approve again. See `GOOGLE_SETUP.md`.
- **Always keep a backup** (More, then Download backup) before trying something big.
