# American Women's Fashion (1938–1975)

**[▶ View the timeline](https://kolby-white.github.io/timeline-project/)**

An interactive [TimelineJS](https://timeline.knightlab.com/) timeline. It asks how changing social roles for American women between 1938 and 1975 shaped women's fashion, across 13 entries in four eras.

- [Original Google Sheets embed](https://cdn.knightlab.com/libs/timeline3/latest/embed/index.html?source=v2%3A2PACX-1vSZwW_uMHT_H850iKbjTQ_zjHXvvk5Aqi0NZTcZTq3gUGGXa-OK5RBlXaGWwtiSNj4h_Zqt1vIGgT_n&font=Default&lang=en&initial_zoom=2&width=100%25&height=650)
- Source and citation review: [SOURCES.md](SOURCES.md)
- AI use log: [AI-USE-LOG.md](AI-USE-LOG.md)

## Project structure

| File | Purpose |
|---|---|
| `data/timeline.csv` | Timeline content in the TimelineJS Google Sheets template format. This is the file to edit. It can be pasted back into the Google Sheet. |
| `data/timeline.json` | Generated from the CSV. `index.html` loads this file. |
| `data/original/timeline-original.csv` | Untouched export of the original Google Sheet, kept as a backup. |
| `index.html` | Self-hosted timeline page with the same options as the original embed. |
| `scripts/build.ps1` | Rebuilds `timeline.json` from `timeline.csv`. |

## Editing

1. Edit `data/timeline.csv`.
2. Run `powershell -ExecutionPolicy Bypass -File scripts/build.ps1`.
3. Preview through a local web server, for example `npx serve .` or `python -m http.server`. Opening `index.html` directly as a file blocks the JSON from loading.

## Design and accessibility

- **Palette:** army green (Part I), parchment white (Part II), oxblood red (Part III), and navy blue (Part IV). The late-1960s slide uses a dusty blue as the bridge into Part IV. Slide backgrounds are set in the `Background` column of `data/timeline.csv`.
- **Contrast:** every slide's text meets WCAG AA (4.5:1 or higher), and most meet AAA (7:1). Light backgrounds use dark ink text and dark backgrounds use cream text. The ratios are listed at the top of the `<style>` block in `index.html`.
- **Not by color alone:** each slide shows a text label naming its era, such as "Part II: The Return to Femininity". The era bands on the time bar keep their text names.
- **Images:** all images are shown in black and white with a CSS filter. The original files are unchanged.
- **Introduction:** the title slide's short "what's here and how to explore it" paragraph is the `title-about` paragraph in the title row of `data/timeline.csv`. On windows 800px tall or shorter, the title slide uses a slightly smaller headline and shorter era photos so it fits without scrolling.
- **Motion:** in-page links scroll smoothly. Comparison results, "Read more" text, the enlarged image view, and the "Show timeline" strip fade in over 0.15–0.2s, with opacity only and no movement. Visitors whose system asks for reduced motion get none of these, and TimelineJS changes slides without its sliding animation.
- **Chapter dividers:** TimelineJS normally shows the four era rows only as bands on the time bar. `scripts/build.ps1` also turns each era row into a chapter-divider slide at the start of its period, using the same title, dates, and description. Each era row's `Background` column in the CSV sets its divider's color.

## Navigation

- **Exhibit bar** (top of the window, always visible): **Start** returns to the title slide. **Previous / Next** step through every slide in order, across all four eras, and show where you are ("Entry 7 of 13"). The four eras form one continuous track: the current era is underlined and checked, a small pointer shows how far through the exhibit you are, and each era button opens that era's divider. **Compare eras** jumps to the comparison section; once you're there it becomes **Timeline** and takes you back. Using the bar from the comparison section scrolls back up to the timeline.
- **Hide / Show timeline** collapses the timeline's navigation bar (the year axis and markers) and puts a slim "Show timeline" strip in its place, naming the entry being viewed. Only the navigation bar is hidden: the slides keep their full size and content. While it's hidden it can't be reached by keyboard. The choice is remembered for the browser session.
- **End of the timeline:** the last entry says so and links back to the start and to the comparison.
- **Slimmer navigation bar:** set with TimelineJS options in `index.html` (about 19% of the timeline's height, 23% on touch screens, at least 167px), with text-only two-line marker labels and a reserved strip for era names, so markers never cover them. Phones start one zoom step closer so markers need three rows, not five. Full marker names show on hover.
- Code: `components/exhibit-nav.js` and `components/exhibit-nav.css`. It uses only TimelineJS's public `goToId()` and its `change` event. The timeline sits in `#timeline-shell`, and collapsing cuts that shell off below the slides, so TimelineJS's own layout never changes.

## Entry summaries and "Read more"

The nine longer timeline entries open with a one- or two-sentence summary. A "Read more" button reveals the entry's full original text, and "Show less" hides it again. The image, caption, date, headline, era label, and source citation are always visible. The four single-paragraph entries are shown in full.

- Summaries: `data/entry-summaries.json`, keyed by slide id. They restate points already in each entry and add no new facts. Delete a summary to show that entry in full again.
- Code: `components/entry-readmore.js` and `components/entry-readmore.css`. They work on the slides TimelineJS has already built, from the existing `decorate()` pass in `index.html`. TimelineJS and `data/timeline.json` are unchanged. If the summaries fail to load, every entry shows its full text.

## Era comparison ("Fashion Through Changing Times")

A section below the timeline lets visitors pick two of the four eras and compare their fashion trends, women's social roles, and how fashion reflected those roles.

- Content: `data/era-comparison.json`. Each point paraphrases existing timeline entries, and each era lists the entries it draws on. These appear as links that open the slide in the timeline.
- Code: `components/era-compare.js` and `components/era-compare.css`. No libraries; it does not change the timeline.
- Images: each era shows three clothing examples (the `images` list for each era in `data/era-comparison.json`). Thumbnails share one 3:4 frame and are cropped, not stretched. Selecting one opens the whole image with its full credit, any caveats, and a source link. Six are reused from the timeline; new files are in `images/compare/`. Credits and licenses are listed in `SOURCES.md`.
