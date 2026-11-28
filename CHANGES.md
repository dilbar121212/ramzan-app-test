# Ramzan App — upgrade notes

## What changed
- `index.html`: SEO tags (description, canonical, Open Graph, JSON-LD), manifest link, service-worker registration,
  high-latitude prayer-time fix (Fajr/Isha no longer collapse in London/Oslo in summer),
  hijri date adjustment buttons (-1 / 0 / +1) that apply to every Hijri conversion, link to the city timetables.
- New: `manifest.webmanifest`, `sw.js` (offline cache), `sitemap.xml`, `ramzan-2027/` (15 Pakistani city pages + index),
  `scripts/pray-from-app.mjs` + `scripts/build-pages.mjs` (regenerate pages: `node scripts/build-pages.mjs`).
- Prayer times for Lahore/Karachi are unchanged by the fix (verified before/after).

## Release rules
1. GitHub Pages has no per-branch preview. Test in a SEPARATE test repo (e.g. `ramzan-app-test`) with Pages enabled first.
2. Bump `VERSION` in `sw.js` on every release so users get new files.
3. After publishing: in Search Console add property `https://dilbar121212.github.io/ramzan-app/`,
   submit `https://dilbar121212.github.io/ramzan-app/sitemap.xml`, then Request indexing for `/` and `/ramzan-2027/`.
4. If a custom domain is added later, change `SITE` in `scripts/build-pages.mjs` and the canonical/og URLs in `index.html`, rebuild.

## Known limits
- Adhan reminders still work only while the app/page is open (needs a native Android app, next phase).
- Near/above the Arctic Circle (midnight sun) some times show "—".
- Firestore rules for the community feed are NOT in this repo and were not reviewed.
