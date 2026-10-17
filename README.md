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

**Settings** (gear) holds rule editing, backup download, restore from a backup file with a version check, and a full reset behind an in-app confirmation sheet.

## Storage

Everything lives in one localStorage key, `appaday-163-rule`, on this device only. Nothing is sent anywhere. Use Download backup to keep a copy or move it to another phone. Saves and backups from the first release, which used a fixed three times a week option, load as weekly at three times.

## Build notes

Single self-contained index.html with inline CSS and JS, no frameworks, ASCII clean. Carries the five home screen icon tags and the two Save to Phone tags for app 163. No window.confirm, canvas roundRect or ellipse, or bare element removal.
