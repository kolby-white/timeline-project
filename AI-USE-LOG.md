# AI Use Log

This log records how generative AI was used to build and revise this project, *American Women's Fashion (1938–1975)*.

## Summary

| | |
|---|---|
| **AI tool** | Claude Code (Anthropic), model Claude Opus 5.5, working directly in the project files through the terminal |
| **Sessions** | Two: November 27, 2026 and December 8, 2026 |
| **Human role** | Created the original TimelineJS exhibit, its 13 entries, historical text, images, and research in Google Sheets before AI was used. Wrote every request below, set the rules the AI had to follow, reviewed the results, and made the decisions flagged in `SOURCES.md` |
| **AI role** | Inspected the project, wrote code and styling, formatted citations, wrote short summaries and captions based on the existing entries, found and verified new public-domain images, tested every change, and committed the work to GitHub |
| **Record of changes** | Every AI-made change is a Git commit marked `Co-Authored-By: Claude Opus 5.5`. See the [commit history](https://github.com/kolby-white/timeline-project/commits/) |

### Ground rules given to the AI

Each request repeated some or all of these instructions:

- Preserve all historical content, research, dates, headlines, and entries. Do not delete, rewrite, or reorder them unless asked.
- Do not invent sources, publication details, URLs, citations, captions, or attributions. Flag anything missing or unverifiable instead of guessing.
- Do not use AI-generated historical images or modern recreations presented as historical material.
- Keep a recoverable copy before overwriting files, and avoid unnecessary changes to TimelineJS itself.
- Inspect the existing implementation first, make only changes that are needed, test the result, and report anything that needs a human decision.

## Session 1: November 27, 2026

| # | What I asked for | What the AI did | Commit |
|---|---|---|---|
| Setup | Create a GitHub repository for the existing TimelineJS project (published from Google Sheets) | Created the repository with a README | `7c73ebe` |
| 1 | Clean up all sources and citations: complete URLs, consistent formatting, sources at the end of each slide, no in-text citations, no invented sources, flag what can't be verified | Exported the timeline data from the published sheet into the project, keeping an unedited copy in `data/original/`, and added a self-hosted version of the timeline (`index.html`). Formatted citations in Chicago style at the end of each slide and checked each source against the live or archived page. Flagged a missing source (Regulation L-85) and unverifiable details in `SOURCES.md` instead of guessing | `3b0c16d` |
| 2 | Improve accessibility and readability: text contrast, black-and-white images, keep the red, white, blue, and army-green palette | Adjusted colors to meet WCAG contrast targets, showed images in black and white with a CSS filter (original files unchanged), and added era labels so periods aren't shown by color alone | `2fe50dc` |
| 3 | Add paragraph breaks to long entries without changing the wording | Split long entries into paragraphs. Wording unchanged | `693983e` |
| 4 | Redesign the title slide so it stands apart from the entries | New title slide design with an era photo strip, using existing timeline images | `30b31bb` |
| 5 | Make the four era slides look like chapter dividers | Turned the era rows into chapter-divider slides with their own colors | `e5a8122` |
| — | The live timeline link didn't work | Fixed the README links | `9a7a833`, `6dfa5af` |
| — | Make the images take up about the same space; crop the white edge off the Rosie the Riveter photo | Evened out image sizes. Cropped the scan border and stored the cropped copy in the project | `495fa7a` |
| 6 | Quality-control pass: initial timeline view, labels, slide layout, era dividers, responsive layout. Don't redesign | Fixed the starting view, era-band labels overlapping years, and responsive issues | `9221141` |
| 7 | Add a "Fashion Through Changing Times" section below the timeline to compare two eras side by side | Built the comparison section. Its summaries paraphrase existing entries only, and each era links to the entries it draws on | `98f9d11` |

## Session 2: December 8, 2026

| # | What I asked for | What the AI did | Commit |
|---|---|---|---|
| 8 | Add visual examples of clothing to each era in the comparison, using authentic, credited historical images | Reused six timeline images and found six new ones from the Library of Congress, National Archives, RISD Museum, UK National Archives, and Flickr, checking each one's creator, date, and license with the holding institution. Captions state only what is visible or what the source says. Flagged two Part IV timeline images that date from after 1975 (1979 and 1976) | `f3ff1d8` |
| 9 | Make long entries easier to read with a short summary and a "Read more" option, without changing their meaning | Wrote 1–2 sentence summaries for the nine longer entries, restating points already in each entry (`data/entry-summaries.json`). The full original text sits behind "Read more", unchanged, and citations stay visible | `75ec44b` |
| 10 | Make the timeline navigation slimmer, let visitors collapse it, and make it easy to return to the start and move between eras | Slimmed the navigation bar using TimelineJS settings, added a hide/show control, and added a bar at the top of the page with Start, Previous/Next, and the four eras | `9b0cf1b` |
| 11 | Final polish for first-time visitors: brief introduction, subtle transitions, consistent design | Added one introductory paragraph to the title slide and short fades that switch off for visitors who prefer reduced motion. Removed a duplicated decorative stripe | `925889d` |
| 12 | Final quality-assurance review before submission. Fix only genuine problems and report the rest | Checked that all 13 entries and 4 eras were unchanged and in order, checked every source and image link, and tested every slide at several screen sizes. Fixed clipped era buttons on tablets and divider text crossing its frame on phones | `c5934c4` |

## AI-written text in the exhibit

The historical entries are my own text. The following text was written by the AI from my existing entries and sources, and I reviewed it:

- Citation formatting (Session 1). The sources are the ones I used; the AI formatted and verified them.
- The era comparison summaries (`data/era-comparison.json`), which paraphrase the timeline entries.
- The nine entry summaries (`data/entry-summaries.json`). Each restates points from its entry and adds no new facts.
- Captions and alt text for the comparison images, limited to what is visible or what the source states.
- The title slide's introductory paragraph ("Across 13 entries in four eras…").
- Interface text (buttons and notes) and project documentation (`README.md`, `SOURCES.md`).

## How the work was checked

- After each change, the AI tested the page in a real browser (headless Microsoft Edge) at desktop, laptop, tablet, and phone sizes. Checks included the content of all 13 entries, navigation, keyboard use, and that nothing overlapped or was clipped. The final run passed 524 automated checks.
- It compared the timeline data against earlier versions to confirm the historical text, dates, and images were unchanged.
- It checked every citation, image, and source link. Some sites block automated checks; those were confirmed by other means and are noted in `SOURCES.md`.

## Open items for my review

Listed in `SOURCES.md`: a missing source for Regulation L-85, unverified Khan Academy content, image credits that name host websites, missing alt text and captions on the timeline's slide images, and two Part IV images dated after 1975.

## Full conversation transcripts

**[Download the full AI use log (AI-Use-Log-timeline-project.html)](https://github.com/kolby-white/timeline-project/releases/download/ai-use-log/AI-Use-Log-timeline-project.html)**

This is the complete record of both sessions, saved by the AI Use Log plugin for Claude Code. It includes every prompt, every AI reply, and every command and file change, plus the helper agents the AI used to read web pages. Download it and open it in any web browser.

- **This project only:** it contains just the two sessions above. Conversations about other projects were left out.
- **Personal details removed:** email addresses, an IP address, and a second GitHub account name were replaced with `[email removed]`, `[IP removed]`, and `[other GitHub account]`. Nothing else was changed.
- **Why it's a download:** the file is about 100 MB, too large to store in the repository itself, so it's attached to the [`ai-use-log` release](https://github.com/kolby-white/timeline-project/releases/tag/ai-use-log) instead.
