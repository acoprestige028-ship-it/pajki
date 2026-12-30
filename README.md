# Pajki: wake windows for Balkan parents

Live: https://pajki.stanivo.rs (starts in Serbian; choose English in the top right menu)

A baby sleep and feeding tracker in Serbian (Latin and Cyrillic), Croatian, Bosnian and English. "Pajki" is baby talk for sleep across the region. A self-initiated concept project; the demo baby and its data are made up.

## The problem
Popular trackers put nap prediction behind a subscription, and we found none that offers wake windows in the local languages together with local vaccination calendars.

## What it does
- **The window.** The next wake window is a real window on a yellow facade: the sun crosses the sky while the baby is awake and lace curtains close as sleep approaches.
- **Prediction that explains itself.** Starts from published age ranges, shifts to the baby's own rhythm as logs build up, and says how much each part counts.
- **Write what happened.** "flašica 120 ml pre 20 min" becomes a log entry. Runs on the device, no AI service.
- **Handover note.** One tap makes a message for grandma or a 7-day report for the pediatrician.
- **Vaccination calendars** for Serbia, Croatia and the Federation of BiH, transcribed from official documents.
- **Private by design.** No account, no server. Installable, works offline when self-hosted.

## Stack
Plain JavaScript modules, HTML and CSS, no dependencies and no build step. `logic.js` is DOM-free and tested.

    npm start   # http://localhost:4173
    npm test

## Limits
- Wake windows are a rule of thumb with little scientific evidence; the app says so.
- The Croatian calendar comes from the ministry's 2026 document marked as a draft. Check all calendars every year.
- Medical text needs review by a pediatrician before a public launch.
- Data lives in one browser. Sync between parents and push reminders need a backend.

## Sources
Cleveland Clinic and Dr. Craig Canapari (wake windows); Huckleberry (nap counts); AASM and National Sleep Foundation (total sleep); vaccination sources are linked in `vaccines.js`.
