# Chrome Web Store listing

Text to paste into the Developer Dashboard. Sections follow the dashboard's tabs.

## Store listing

**Name** (comes from manifest.json)

Tidy Scholar: Venue-First View for Google Scholar

**Summary** (comes from manifest.json, 132 characters max)

Tidies Google Scholar profile paper lists: venue acronym and year first, full author names with the profile owner highlighted.

**Description**

Tidy Scholar makes the paper list on a Google Scholar profile page easier to scan.

Each paper is shown as:

  OSDI 2026    Paper title
               First Author, Profile Owner, Third Author
               20th USENIX Symposium on Operating Systems Design and Implementation

What it does
- Puts the venue's short name and the year in front of each title (OSDI 2026, CVPR 2024, J. Med. Internet Res. 2026).
- Replaces Scholar's abbreviated author list ("J Kim, ...") with full author names.
- Highlights the profile owner in every author list (bold, underline, or both).
- Keeps the venue's full name on its own line.

Venue names
- Built-in rules for systems, architecture, database, security and ML venues, plus a database of several hundred conference acronyms and tens of thousands of journal abbreviations.
- Add your own short names in the popup, one "NAME = pattern" per line.
- A venue with no known short name shows the year only; its full name is still shown.

Good to know
- Works on Google Scholar profile pages. Search results are not changed.
- To get full author and venue names, the extension loads each paper's detail page from Google Scholar as rows come into view, and caches the result for 30 days. You can limit or turn this off in the popup.
- No account, no tracking, no data leaves your browser.
- Open source: https://github.com/yulistic/mygscholar

Tidy Scholar is an independent project. It is not affiliated with or endorsed by Google.

**Category**: Tools (or Education)

**Language**: English

## Privacy

**Single purpose**

Reformat the list of papers on Google Scholar profile pages so that the venue, year, authors and profile owner are easier to read.

**Permission justification: storage**

Saves the user's display settings (highlight style, alternative name spellings, custom venue short names) and caches the author and venue text of papers already viewed, so they are not requested again.

**Host permission justification** (content script on scholar.google.com/citations)

The extension changes how the paper list on Google Scholar profile pages is displayed, so its content script must run on those pages. It also requests paper detail pages from the same site to read full author and venue names.

**Remote code**: No, the extension does not use remote code. All scripts are in the package.

**Data usage**: none of the listed data types are collected. Check the three certification boxes (no sale of data, no unrelated use, no creditworthiness use).

**Privacy policy URL**

https://github.com/yulistic/mygscholar/blob/main/PRIVACY.md

## Distribution

Free, all regions, public.

## Test instructions

No account is needed. Open any Google Scholar profile, for example
https://scholar.google.com/citations?user=5CarhN4AAAAJ
The paper list is reformatted automatically. Click the toolbar icon for options.

## Images to prepare by hand

- Screenshots of a profile page with the extension on (and one with it off, for contrast).
- The store icon is icons/icon128.png.
