# Pajki

**A free baby sleep tracker that shows the next nap as a window.** The sun crosses the sky while the baby is awake, and the curtains close as sleep gets near.

**[Try it: pajki.stanivo.rs](https://pajki.stanivo.rs)** (opens in Serbian; pick English in the top right menu)

![Pajki home screen: the next nap shown as a window](portfolio/1.png)

No account, no ads, no subscription. Your log stays on your phone. "Pajki" is baby talk for sleep across the Balkans.

## What it does

- **Predicts the next nap** from the baby's age and own rhythm, and explains why it picked that time.
- **Understands plain sentences.** Type "bottle 120 ml 20 min ago" and it becomes a log entry. This runs on the device, with no AI service.
- **Shows seven days** of sleep and feeding in one chart.
- **Writes the handover note** for grandma or a sitter, and a weekly report for the pediatrician.
- **Includes vaccination calendars** for Serbia, Croatia and the Federation of BiH, copied from official documents.
- **Works offline** after the first visit.
- **Speaks** Serbian (Latin and Cyrillic), Croatian, Bosnian and English.

![Rhythm, health and handover screens](portfolio/2.png)

## How to use it

1. Open [pajki.stanivo.rs](https://pajki.stanivo.rs) on your phone.
2. Add it to your home screen. iPhone (Safari): Share, then Add to Home Screen. Android (Chrome): three-dot menu, then Add to Home screen.
3. Open Pajki from the new icon and tap **Add your baby**.
4. Tap **Fell asleep** when the baby falls asleep and **Woke up** when the baby wakes.

The log lives only on that phone, so copy a backup from **Profile** now and then.

## Run your own copy

You need Node.js for the tests and Python 3 for the local server. There is nothing to install or build.

```bash
git clone https://github.com/acoprestige028-ship-it/pajki.git
cd pajki
npm start   # http://localhost:4173
npm test
```

To put it online, upload the files to any static host. If you use GitHub Pages, delete the `CNAME` file or change it to your own domain.

## Add your language or country

- **Language:** all texts are in `i18n.js`, one row per text.
- **Vaccination calendar:** add your country in `vaccines.js` and link the official source.
- **Sleep logic:** `logic.js` has no interface code and is covered by tests.

Pull requests and issues are welcome.

## Good to know

- Wake windows are a rule of thumb with little scientific evidence. Tired signs matter more than the clock.
- **This is not medical advice.** No doctor has reviewed the health texts yet.
- Vaccination calendars change. The Croatian one comes from a 2026 document marked as a draft. Always check with your pediatrician.
- Two parents can't share one log yet, and there are no notifications.

## Sources

Cleveland Clinic and Dr. Craig Canapari (wake windows), Huckleberry (nap counts), AASM and National Sleep Foundation (total sleep). Vaccination sources are linked in `vaccines.js`.

## License

[MIT](LICENSE): use it, change it and share it freely. A self-initiated concept project, built with AI assistance. The demo baby and its data are made up.

If Pajki helps you, a star helps other parents find it.
