# Tidy Scholar

Chrome extension (Manifest V3) that reformats the paper list on a Google Scholar
profile page:

```
OSDI 2026     Paper title
              First Author, **Profile Owner**, Third Author, ...
              20th USENIX Symposium on Operating Systems Design and Implementation (OSDI 26)
```

- Venue short names come from, in order: your own rules (popup, `NAME = regex`),
  the hand-written rules in `src/lib.js` (`VENUE_RULES`), and the generated database
  `src/venues.js` (conference acronyms, then journal abbreviations). A venue found
  nowhere shows the year only.
- The venue's full name is always shown on the bottom line.
- Scholar's list abbreviates authors ("J Kim, ...") and cuts long venues, so the
  extension loads each paper's detail page for the full values: three requests at a
  time, only for rows near the viewport, cached for 30 days. This can be limited
  or turned off in the popup. If Scholar refuses a request, the extension stops
  asking for six hours.
- The profile owner is matched by name; add other spellings in the popup.

## Install

1. Open `chrome://extensions` and turn on Developer mode.
2. Click "Load unpacked" and choose this folder.
3. Open a Scholar profile. Click the extension icon for options.

## Develop

`node --test test/lib.test.js` runs the tests for the pure helpers in `src/lib.js`.

`tools/package.sh` builds the Chrome Web Store upload in `dist/`. Listing text is in
`store/listing.md`; the privacy policy is `PRIVACY.md`.

## Venue database

`src/venues.js` is generated; rebuild it with `tools/build_venues.py` (needs PyYAML,
usage in the file's header). Sources:

- Conferences: [ccfddl/ccf-deadlines](https://github.com/ccfddl/ccf-deadlines) (MIT)
- Journals: [JabRef/abbrv.jabref.org](https://github.com/JabRef/abbrv.jabref.org) (CC0)

Not affiliated with or endorsed by Google. Google Scholar is a trademark of Google LLC.
