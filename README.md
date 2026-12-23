# Recall
Serve the repository root with GitHub Pages (main, / root), then open app/ over HTTPS. For local development use python3 -m http.server 8145. Run node test.cjs with Playwright installed and CHROME pointing to a Chromium executable.

## Study
Space reveals. Rate 1–4. Practice leaves the schedule unchanged. Tap a deck name for more actions. Imported cards with a topic field can be practised by topic. The first session loads knowledge/cards.json, and the original Syria history set also loads for older collections. Use Import → Check published deck for subsequent additions. Changed IDs that conflict are offered as separate copies. Review dates from v1 are preserved until the next rating, when FSRS starts with a new memory state. Retention and daily limits are global.

## Data
This repository is public. Keep personal material out of Git. Browser storage is quota-limited and shared by apps on the same origin. Use only non-sensitive study material. Back up regularly under Settings. Restore replaces the local collection. TSV export is text only. JSON backups include media, schedules and ratings.

Import accepts an array of objects with front, back, deck, tags, source, sourceTitle and optional topic, context and stable id. For a single cloze use {{Paris}} in the front. TSV uses front, back, optional tags. Duplicate checks normalize question spelling and punctuation. Image attachments are limited to 500 KB each.

Scheduler bundled from ts-fsrs 5.2.3 (MIT), minified from dist/index.umd.js with esbuild. See app/FSRS-LICENSE.txt.

## Recovery and device sync

Recall migrates the existing browser collection to IndexedDB on first use and leaves the old localStorage copy untouched. Close older tabs before upgrading. The browser may evict site data, so keep an external backup. On supported browsers use Settings → Request persistent storage to reduce that risk.

- Download backup saves all cards, media, schedules and ratings as plain JSON. Keep it private.
- Merge from another device combines both histories by event ID, uses the latest schedule per card and applies the latest timestamped card edit or deletion separately. Reviews made on both devices are counted, but concurrent schedules are not replayed. Keep clocks accurate. Same-version conflicts prompt for a choice. Save the combined file and merge it on your other device.
- On browsers offering Link folder, choose a dedicated private synced folder. Recall merges Recall Sync.json when linked and updates it after saves while the tab is open. Reconnect each session. Allow the file to finish syncing before switching devices. A changed file pauses writes until you reconnect. Cloud provider conflicts can still occur. iPhone users can transfer downloads with Files.
- Restore replaces all local data and disconnects the folder. Recovery keeps up to seven daily snapshots made on first save and seven safety snapshots including pre-restore and pre-merge copies. These are local to this installation.
- The scheduled review queue prioritises due cards. Learning steps due again today return when due, including while the end screen remains open. Practice never rates cards. Card details after reveal show the current FSRS estimate when a memory state exists.
