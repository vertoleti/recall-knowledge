# Recall — Knowledge

Independent mobile-first knowledge app. This is the independent recall-knowledge repository. Until repository visibility is changed to private, add only public, non-sensitive learning material. No Venn integration or vocabulary sync. The public starter collection is in ../knowledge/cards.json. The working collection, imports, edits and review history are in IndexedDB under recall-knowledge, migrated from recall-knowledge-v1.

## Card-writing workflow for ChatGPT

When asked to add learning cards, identify the requested deck, fetch existing entries, research facts with reliable public sources when needed, deduplicate semantically, and append atomic cards with stable IDs. Preserve all old knowledge card IDs. Never include confidential or non-public professional material without explicit permission and appropriate approved storage. Do not copy third-party images without a suitable licence; include attribution in extra and source fields. For time-sensitive facts include an as-of date. Confirm commit success and report card count. Use JSON exclusively. Language study requests belong to Venn and must never be written to Recall.

JSON fields:
- id: stable unique string
- deck: hierarchical label, e.g. "History / Middle East"
- front: question
- back: concise answer
- context: explanation shown after revealing the answer
- topic: optional label for practice within a deck
- type: basic, map, image, cloze, timeline, concept
- tags: array of strings
- source: optional source URL
- sourceTitle: optional readable source name
- frontImage / backImage: optional HTTPS image URL or same-origin path
- frontAlt / backAlt: accessible description; avoid revealing answer in prompt alt text
- asOf: optional ISO date

Example: {"id":"geography-demo-001","deck":"Geography / Europe","front":"Which sea lies between Sweden and Finland?","back":"The Baltic Sea, including the Gulf of Bothnia.","type":"basic","tags":["geography"]}

## Hosting and privacy

The public GitHub Pages app serves the starter collection and caches it for offline use. Import personal cards from JSON in the app. Imports and reviews are stored on that device and are never pushed to the repository. Settings → Download backup exports the complete collection, including FSRS schedules. Restore replaces the local collection. Merge combines histories with a second device. See the root README for private folder sync and recovery.

## Atomic card standard

One card tests one independently gradable answer. State the subject explicitly. Specify country, date, institution or school of thought wherever needed. Hide the deck, source and every other card and read the question again. Split lists, paired definitions, dates and causes into separate questions. Move examples and nuance to Context. Use one question mark or a single cloze. Check for near-duplicates and unsupported claims before publishing. Preserve IDs for the same learning objective and assign new IDs to new questions. Test the starter deck against issue() in quality.js.
