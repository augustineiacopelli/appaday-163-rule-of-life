# AppADay 163: Rule of Life Builder

**Category:** P (Productivity and Life)
**Claude API:** No
**Live:** https://augustineiacopelli.github.io/appaday-163-rule-of-life/
**Portfolio:** https://augustineiacopelli.github.io/appaday/

Rule of Life Builder helps a Catholic man write a short, sustainable rule across prayer, Scripture, the sacraments, service, and fasting, then live it week by week. Check off each day, review every Sunday, track whether the rule holds over months, and export it as plain text for a spiritual director.

## How it works

On first run you write one sentence for each of the five areas (120 characters each) and choose how often it applies: daily, weekly (with a times a week stepper from 1 to 6), or monthly. All five are required before the rule begins.

**This Week** shows the Monday through Sunday week with arrows to move between weeks. Past weeks stay editable and the next arrow stops at the current week. Each commitment has seven day boxes with today ringed and future days locked, plus a hits over target count. Daily commitments target 7, weekly commitments target the number of times you set, and a monthly commitment is satisfied by one check anywhere in that calendar month (a week belongs to the month that holds its Thursday). The adjustment from your most recent review appears at the top as a This week I will banner.

**Sunday review** appears on Sunday, and on later days while last week is still unreviewed. It shows the week's score, asks whether you kept the rule (yes, mostly, or no, required), and asks what got in the way and what one adjustment you will make. Saving the same week again replaces the earlier review. Each review freezes a snapshot of the rule and scores as they stood that week.

**Archive** draws the last twelve weeks as bars, with height set by the share of marks kept and color set by your Sunday answer. Below it are the kept or mostly share and every review, newest first, each with a button to reopen that week.

**Export** produces a plain text version of the rule with frequencies, this week as X and o marks, and either the last four or all reviews. Copy, Share (where the browser supports it), and Download .txt.

**Settings** (gear) holds rule editing, sync across devices, backup download, restore from a backup file with a version check, and a full reset behind an in-app confirmation sheet.

## Storage

Everything lives in one localStorage key, `appaday-163-rule`, on this device. Sync settings live in a second key, `appaday-163-sync`. With sync off nothing is sent anywhere; Download backup keeps a copy or moves it to another phone. Saves and backups from the first release, which used a fixed three times a week option, load as weekly at three times.

## Sync across devices (optional)

Sync keeps a phone, a laptop, and any other browser on the same rule, checks, and reviews. It runs through a Google Apps Script Web App that you deploy yourself, which stores the rule as one plain JSON file in an **AppADay Sync** folder in your own Google Drive. No shared server and no third party is involved. Local storage stays the copy of record, so the app works offline and a failed sync never blocks you; the gear shows a small dot that is green when synced, gold while syncing, and red when the last try failed.

### Setup (about five minutes)

1. Go to script.google.com and click **New project**. Name it **AppADay Sync**.
2. Delete everything in `Code.gs` and paste in all of `AppsScript-Code.gs` from this repo.
3. Open **Project Settings** (gear on the left), scroll to **Script Properties**, and add a property named `SYNC_PASSPHRASE` whose value is a long passphrase of your own (12 characters or more, not reused anywhere). Save. (Putting it in the constant at the top of the code also works, but the property keeps it out of the code.)
4. In the function dropdown pick **setup** and click **Run**. Approve the Drive permission (choose your account, then Advanced, then Go to AppADay Sync, since it is your own unverified script). The log should say Ready and name the folder.
5. Click **Deploy**, then **New deployment**. Gear icon, choose **Web app**. Execute as **Me**, Who has access **Anyone**. Click **Deploy** and copy the Web app URL (it ends in `/exec`). To check it, open that URL with `?app=163&pass=YOURPASSPHRASE` on the end; it should show `{"app":"163","rev":0,...,"data":null}`. An `unauthorized` reply means the passphrase did not match. If yours contains `+`, `&`, `#`, `%`, `?` or a space, the address bar mangles it in this hand-typed test (the app itself encodes it correctly), so letters and numbers are simplest.
6. In Rule of Life Builder tap the gear, scroll to **Sync across devices**, paste the URL and passphrase, tap **Test** (it should say Connected), then **Save and sync**.
7. Repeat step 6 on every other device with the same URL and passphrase.

If you later change the script, use **Deploy, Manage deployments, Edit, Version: New version** so the URL stays the same. A brand new deployment gets a new URL that every device would need.

### How merging works

Each sync pulls the Drive copy, merges it into this device's copy, saves locally, then pushes the result back with the revision number it pulled. If another device wrote in between, the script answers conflict and the app pulls and merges again. Merging is fine grained: every day box carries the time it was last tapped, so checking Monday on the phone and Thursday on the laptop keeps both, and unchecking a box on one device clears it on the others. Rule text keeps the latest edit, and each week's review keeps the latest save. Data from before sync has no times yet, so the first sync combines checks from both sides rather than dropping any.

A few actions act on every device on purpose. **Erase everything** clears the rule in Drive and on every synced device. **Restore from file** replaces the Drive copy too. If a device that has never synced holds a different rule from the one in Drive, the app asks which to keep before touching anything.

Sync triggers when the app opens, when you return to it, shortly after any change, and when the connection comes back. To stop syncing on one device, open the gear and tap **Turn sync off**; that device keeps its copy and the others are untouched.

### Moving to a home server later

The app knows nothing about Google. It speaks a two call contract, so any server that honors it can replace Drive by pasting its URL into Settings:

```
GET  URL?app=163&pass=PASSPHRASE
     -> {"rev":N,"updatedAt":"ISO","data":{...} or null}   or {"error":"..."}
POST URL   body (text/plain): {"app":"163","pass":"...","baseRev":N,"data":{...}}
     -> {"ok":true,"rev":N+1}   or {"error":"conflict","rev":M}
```

`sync-server.js` in this repo is a working reference server for that contract (Node 18 or later, no dependencies): `PASS=yourpassphrase PORT=8787 node sync-server.js`. Put it behind HTTPS (Caddy, Tailscale Funnel, or a Cloudflare Tunnel), since the app is served over https and browsers block plain http calls from it. To move, run one sync on Drive so every device is current, point one device at the new URL (it pushes its full copy into the empty server), then point the rest. The same script and the same server can carry other AppADay apps later, since each app sends its own number and gets its own file.

## Build notes

Single self-contained index.html with inline CSS and JS, no frameworks, ASCII clean. Sync adds two companion files that are not loaded by the page: `AppsScript-Code.gs` (the Drive backend you paste into Apps Script) and `sync-server.js` (the home server reference). Carries the five home screen icon tags and the two Save to Phone tags for app 163. No window.confirm, canvas roundRect or ellipse, or bare element removal.
