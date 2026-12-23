# Google setup (one time, about 10 minutes)

This gives the app permission to keep your plans in a shared file in Google Drive. You only do it once, and you only need ONE client ID for both phones.

Google changes the names of its screens now and then, so the words below may differ slightly. The ideas stay the same.

## 1. Make a project

1. Open <https://console.cloud.google.com> and sign in with either of your Gmail accounts.
2. At the top, open the project picker and choose **New project**. Name it `Our Little Planner` and create it. Make sure it is the selected project.

## 2. Turn on the Drive API

1. Go to **APIs & Services, then Library**.
2. Search for **Google Drive API** and press **Enable**.

## 3. Set up the consent screen

1. Go to **APIs & Services, then OAuth consent screen** (it may now be called **Google Auth Platform**).
2. Choose user type **External**.
3. Fill in the app name (`Our Little Planner`), a support email and a developer email (your Gmail is fine).
4. Keep the publishing status as **Testing**. You do not need to publish or verify the app.
5. Under **Test users**, add **BOTH Gmail addresses** (yours and your partner's). Only test users can sign in while the app is in Testing.
6. If asked about scopes, add `.../auth/drive`, `openid`, `email` and `profile`.

## 4. Create the client ID

1. Go to **APIs & Services, then Credentials**, then **Create credentials, then OAuth client ID**.
2. Application type: **Web application**.
3. Under **Authorized JavaScript origins**, add your site address WITHOUT anything after the host name:

   `https://YOUR-USERNAME.github.io`

   No trailing slash and no `/Our-Little-Planner` at the end. Leave "Authorized redirect URIs" empty.
4. Create it and copy the **Client ID**. It ends in `.apps.googleusercontent.com`. The client ID is not a password, but treat it tidily.

## 5. Put it in the app

Either:

- **In the app (easiest):** on the Welcome screen's last step, or in **More, then Sync with Google Drive**, paste it into **Google client ID** and tap **Connect Google**. Do this on each phone.
- **Or in the file:** open `config.js`, paste it between the quotes of `DEFAULT_CLIENT_ID`, and upload the file. Then the field disappears and both phones are ready. Bump the version as described in the README.

## 6. What you will see the first time

- A Google window asks you to choose the account and says **"Google hasn't verified this app"**. That is normal for a private app. Tap **Advanced**, then **Go to Our Little Planner (unsafe)**, then allow Drive access.
- The first person to connect is asked **"Are you the first to set this up?"**. Say **Yes**. The app creates `our-planner-data.json` in that person's Drive and shares it with the other Gmail (no email is sent).
- The second person connects. The app finds the shared file by its name, so they only have to approve Google access.

## Things to know

- **Please never change the client ID later.** Google ties the approval to it. If you do, both phones must approve again. Your data file is not lost, but it is a hassle.
- **Testing mode re-asks now and then.** Google may ask you to approve again about once a week while the app is in Testing. Tap **Reconnect** when the chip says so.
- **The permission is the full Drive scope** (`.../auth/drive`), not the narrower "files created by this app" one. That is needed so a file made by one Google account can be opened by the other. The app only ever looks for the file named `our-planner-data.json`.
- **Leaving.** To stop sharing, open the file in Drive and remove your partner, or press **Sign out** in More. You can also remove the app at <https://myaccount.google.com/permissions>.

## Google Calendar import (optional)

The **Import from Google Calendar** button reads your Birthdays calendar and any calendar you tick, shows a tick-list, and adds only what you confirm as special dates. It is read-only.

1. In the same Cloud project, open **APIs & Services, then Library**, search for **Google Calendar API** and click **Enable**.
2. Nothing else changes: same client ID, same test users.
3. The first time each of you taps the button, Google asks to **view your calendars**. Allow it once. If Google shows "unverified app", choose Advanced, then continue (this is normal while the app is in Testing).

If the import says the Calendar API is not switched on, repeat step 1 and try again.

## If sign-in fails

| Message | Likely reason |
|---|---|
| "Error 400: origin_mismatch" | The JavaScript origin is wrong. It must be exactly `https://YOUR-USERNAME.github.io`. |
| "Access blocked: app has not completed verification" | The Gmail you used is not in the **Test users** list. |
| "Pop-up was blocked" | Allow pop-ups for the site and tap **Connect Google** again. |
| Chip stays on **Local only** | The client ID box is empty or has a typo or spaces. |
| "Please allow Drive access" | You un-ticked the Drive permission. Connect again and keep it ticked. |
