# Recall — Knowledge

Independent mobile-first knowledge app. This is the independent recall-knowledge repository. Until repository visibility is changed to private, add only public, non-sensitive learning material. No Venn integration or vocabulary sync. Knowledge cards are stored in ../knowledge/cards.json.

## Card-writing workflow for ChatGPT

When asked to add learning cards, identify the requested deck, fetch existing entries, research facts with reliable public sources when needed, deduplicate semantically, and append atomic cards with stable IDs. Preserve all old knowledge card IDs. Never include confidential or non-public professional material without explicit permission and appropriate approved storage. Do not copy third-party images without a suitable licence; include attribution in extra and source fields. For time-sensitive facts include an as-of date. Confirm commit success and report card count. Use JSON exclusively. Language study requests belong to Venn and must never be written to Recall.

JSON fields:
- id: stable unique string
- deck: hierarchical label, e.g. "History / Middle East"
- front: question
- back: concise answer
- extra: optional context, explanation or attribution
- type: basic, map, image, cloze, timeline, concept
- tags: array of strings
- source: optional source URL
- sourceTitle: optional readable source name
- frontImage / backImage: optional HTTPS image URL or same-origin path
- frontAlt / backAlt: accessible description; avoid revealing answer in prompt alt text
- asOf: optional ISO date

Example: {"id":"geography-demo-001","deck":"Geography / Europe","front":"Which sea lies between Sweden and Finland?","back":"The Baltic Sea, including the Gulf of Bothnia.","type":"basic","tags":["geography"]}

## Hosting and privacy

The repository was public at migration; no deployment or visibility change has been performed. Serve the repository root over HTTPS behind access control, with app/index.html as the app route. Do not publish private decks via public GitHub Pages or embed GitHub access tokens in JavaScript. For a public shell deployment, keep content behind a separate authenticated endpoint or import files manually. After the site is deployed, open the URL in Safari, use Share > Add to Home Screen > Open as Web App.

Sync fetches only the knowledge JSON on the same origin. On failure it retains the existing local library. Local review history is not sent to GitHub; export a backup and import it on another device. Scheduling is a simple interval algorithm, not FSRS, and does not import Anki scheduling history. Map and image cards currently support static media rather than clickable geographic questions. External images need network access unless separately cached. The app is a first implementation and requires browser/device testing before relying on it.
