# Hi-fi review: v4 "Proof", Home mockup

Reviewed 2026-12-26. Material: `docs/v4/mockups/hifi/` (`index.html`, `thoughts.html`, `proof.css`, `proof.js`, `shots/`), `brandbook.md`, `decisions.md`, `reviews/lofi-review.md`, the logo sheet and SVGs, the live v3 site and `src/`, and the peg.

## Verdict

**Ship the direction with the listed changes.** The direction is right and most of it should be ported untouched: the name lock-up, the two inks, the develop interaction and the lilies are what Paul asked for, and none of it reads as SaaS. It is heavier than the peg (a 227px bold name over a mostly black photograph, against the peg's regular-weight type and pastel flowers), but it reads as a zine cover, not an agency reel. The wireframe Paul was shown already had the name at 141px, and his only objection was to the print pile, so I take the big name as accepted.

It is not ready to build as is, for four reasons:

1. The ending is still a small services table with a portrait beside it. That is the one screen that contradicts "I don't want it to be like hey hire me".
2. Three things break when run: the cover follower overlaps the titles at 1024, the inner-page header wraps at 390, and the name is cut off whenever the web font is missing.
3. Two parts of the page exist only in JavaScript (the lily bed) or only at one pixel ratio (the dither cells), and the brandbook's plan for build-time dither twins does not survive a fluid layout.
4. `proof.js` is written for full page loads. About a third of it has to be restructured for `<ClientRouter />`, and the Thoughts page dropped content the real page must keep.

None of this needs another mockup round. The changes below are exact enough to build from.

## How this was checked

Ran, in the in-app browser at 1440, 1024, 390 and 320 wide (DPR 2; the 390 and 320 runs emulated a touch phone):

- Arrival, the seed patch, brushing with the pointer, tap pools, Enter on the photograph, session memory across reload and navigation.
- A scripted scrub across the whole hero: 180 frames at 45px per frame. Frame interval median 8.3ms, max 9.3ms, no long tasks.
- Timed the pure functions: hero dither build 18ms at 467×350 cells, 5ms at the phone size, Atkinson pass alone 1.6ms, lily bed 18ms.
- The wipe at `?sheet=0.55` and `?sheet=1`, a real click through to Thoughts, then Back and Forward.
- Tab order through Home, focus ring on the photograph, the mobile menu and Escape.
- Contrast for every token pair (computed, table below), overflow and hit areas at 390.
- Fonts blocked, by swapping the family for `system-ui` and Arial.
- A dither canvas scaled to a non-integer cell size, to test build-time twins.
- The Oddhalls screenshot pushed through the same dither, to test one of the fixes.
- Reduced motion, in headless Chrome with `--force-prefers-reduced-motion`.
- Headless full-page captures at 768, 1024, 1920 and 2560.

Not checked, and the builder must: a real phone, Safari and Firefox, Windows at 125% and 150% scaling, a throttled network, and a page with scripts disabled (the capture failed; what I say about no-JS is read from the CSS, plus one accidental run where `proof.js` failed to load and the 2.5s fallback fired). I judged the wipe from stills and timings, not by feel in real time. My headless captures at 390 were invalid (Chrome will not open a window that narrow), so all phone findings come from the in-app browser.

## Against the brief

| Brief | Met? | Note |
|---|---|---|
| Personal, not "hire me" | Mostly | The hero, Thoughts, Projects and Now are his work shown plainly. The ending is not: see M1. |
| Analog, zine, printed | Yes | Dither, two inks, hairlines, lilies. No tape, no tilt, no borders. |
| Not SaaS | Yes | No pills, cards, glass, gradients or glows anywhere. |
| No micro-copy, badges, marketing text | Yes, with two notes | Nothing on Home is a badge or a kicker. The folio number is the only decorative label left (S9). The second sentence of `heroWho` ("working in Metro Manila, Clark, Cebu and online") is a service-area line; it is Paul's copy, so it stays, but ask him. |
| Ink black `#050517`, fatigue green, white base | Yes | One green fill on the page, as specified. |
| Work with me is the main CTA | Yes | Last in the header, the only green word, visible beside Menu at 390, and the one button at the end. Findable without leading. |
| GSAP, a transition on every page, many pages per session | Partly | The wipe works. It is too long for the fifth click (S1) and nothing in it is ported to ClientRouter yet. |
| Dithering | Yes | The best thing in the mockup. |
| Lily monogram | Partly | The mark is good at size. In the header the stamens are hairlines (S2). |
| Keep content and IA | Home yes, Thoughts no | The Thoughts page dropped the intro, filters and excerpts (M8). |
| Closer to the peg or to an agency? | Between | Lighter than an agency site once the follower goes and the wipe shortens. Heavier than the peg, by choice. |

## Must change

### M1. The ending reads as a services list
`index.html` `.end`, `proof.css` lines 103–117. I agree with the maker. A headline, three bold labels each with a sentence, a programme link, a button and a portrait is a pricing-table skeleton. The three sentences are the pitch, and they already live on Work with me.

Change to:

- **Columns 1–7:** the `heroStatement` h2, type unchanged.
- Under it, one row of four plain text links at body size, weight 500, `ink`, 28px apart, each with the marker: **With you**, **For you**, **Advising** (to `/work-with-me/#with-you`, `#for-you`, `#advise`) and **AI-Resilient Organisation** (to the programme page). No descriptions.
- `.close`: the button first, then the email address as the large text link. Make `.say` a flex column and give `.close` `margin-top:auto`, so the button sits on the portrait's bottom edge.
- **Columns 9–12:** the portrait, 4:5, four columns wide instead of five.
- **820 and below:** h2, portrait, link row (wrapping, gap 8px 24px), close. Portrait width `min(83%, 320px)`, still bleeding left. At 768 the portrait is currently 616×770, larger than the headline it sits under.

This removes the three mode sentences from Home. Record it in `decisions.md` as a new row ("recommended by reviewer; undo by re-adding the `<span>` lines"), next to the six steps, which went the same way. The line "Not sure which of these you need? That's what the first call is for." is also gone from Home; record that too.

### M2. Remove the cover that follows the pointer
`.follow` in both HTML files, `proof.css` 76–79, `proof.js` 219–239.

- At 1024 it covers the title being hovered and its neighbours. Measured: the cover's left edge is at 628px and the widest title ends at 757px. The clamp `innerWidth - 396` wins over the "clear of every title" rule; even at 1440 the cover clears the longest title by only about 6px.
- It hides the dates in three rows and sits flush against the viewport edge, outside the page margin.
- It works on two of six essays, so four rows appear to do nothing.
- It does nothing on touch, yet `morty.webp` and `rain.webp` (148 KB) still download at 390.
- It keeps animating under reduced motion.

Covers go in the row instead (M8). This also removes a hover-image follower, which is the most agency-like gesture in the mockup.

### M3. The lily bed must be a static image
`proof.js` 241–354. The bed is drawn by script on every load, so with scripts blocked, or when `proof.js` fails, every page ends in an empty 300–640px box. It also costs 18ms and about 110 lines.

- Export it once from the mockup's `bed()` (seed 11) as two indexed three-colour PNGs: **tall**, 960×200 cells, and **short**, 960×150 cells. Commit them as assets like the logo. Delete `bed()` and its resize handler.
- Show them as a `background-image`, `center bottom`, `repeat-x`, `image-rendering: pixelated`, at a whole number of device pixels per cell. One line of script sets `--px` to `Math.round(n * devicePixelRatio) / devicePixelRatio` (n = 3 from 821 up, 2 below); the CSS fallback is `3px`.
- **Home:** tall at 3px from 1200 up (600px high), short at 3px from 821 to 1199 (450px), short at 2px at 820 and below (300px).
- **Every other page:** short at 2px (300px). On Thoughts the full bed is 590px of an 1,839px page, a third of it, and it is in view before the list ends. This is where I side with the lo-fi review against the brandbook.

### M4. Keep the dither in the browser, and snap the cell to device pixels
`proof.js` line 71 and `build()`; brandbook section 9.

I disagree with the brandbook here. A dither twin made at build time can only be shown at a whole number of device pixels per cell, and the plate is fluid (66vw). I scaled the hero canvas from 2px cells to 1.81px and a plaid lattice appeared across the whole picture. Cropping the twin instead would put it out of register with the photograph under it.

The runtime cost is small: 18ms for the hero at 1440, 5ms on a phone.

- Keep `build()` as written, working from the photograph already on the page. Do not generate twins with sharp.
- Line 71 snaps the cell only below 821 wide. Use `cell = Math.round(t * devicePixelRatio) / devicePixelRatio` at every width (t = 2 from 821 up, 1.5 below). At Windows 125% a 2px cell is 2.5 device pixels and will show the same lattice.
- Recompute `cell` inside `build()`, not once in the constructor, and rebuild when `devicePixelRatio` changes (browser zoom).
- Guard `hi - lo` against zero (a flat image divides by zero).

### M5. Inner-page header wraps at 390
`thoughts.html` header, `proof.css` 141–146. At 390 the wordmark breaks into two lines and "Work with me" into two (three at 320), each line with its own underline. At 820 and below hide the wordmark text visually (keep it for screen readers) and add `white-space: nowrap` to `.work` and `.brand`.

### M6. The name is cut off without the web font
`proof.css` line 48. With the family swapped to `system-ui` the name's right edge is at 1,739px in a 1,440px viewport; with Arial, 2,069px. `overflow-x: clip` hides the rest, so the page reads "PAUL FERNAND". The same happens for a moment on every slow font load.

- Self-host and preload the Bricolage Latin file.
- Add a fallback `@font-face` (`local("Arial")`) with `size-adjust: 66%` and put it second in the stack. 66% is the measured ratio; it guarantees the fallback is no wider than the real face.
- Size the name in container units, not `vw`: make `.wrap` a size container and use `min(17.08cqi, 14.55rem)`. `vw` includes a classic scrollbar, so on Windows the name will run about 16px past the right margin. (Derived from the CSS; I could not test Windows.)

### M7. Reduced motion still gets a full-screen green flash
`proof.js` 383 and 397. The "crossfade" fades the green sheet in over the whole viewport and out again. Under `prefers-reduced-motion` there is no sheet: swap the page and nothing else.

### M8. The Thoughts page lost content
`thoughts.html`. The live page has an intro line ("Essays and half-formed notes. About things that bother me."), a topic filter and an excerpt on every row. The mockup has none of them. Paul's instruction is to keep the content. The spec is under "Thoughts index" below.

### M9. No skip link
Both HTML files. v3 has one (`BaseLayout.astro` line 149). Keep it, restyled: visible on focus, `ink` on `paper`, the standard focus ring.

### M10. Do not copy the navigation code; port it
`proof.js` 356–402 and the inline head script. See "What will not survive ClientRouter". Listed here because copying it produces a site that works on the first page and breaks on the second.

## Should change

### S1. Shorten the wipe
Cover 240ms, then clear 360ms, is 600ms of dark green over a white site on every click, and 860ms on a first visit with the title rise. On localhost the real mockup takes about 730ms from click to content (240 + 128 to first paint + 360). That is a toll by the fifth page.

- Cover 240ms `power2.in`, clear **240ms** `power2.out`. Both are on the allowed list. Total 480ms.
- Start the fetch and the cover together and swap when both are done, so a prefetched page never waits and a slow one holds under the sheet with the header still visible.
- Build the sheet from CSS, not a canvas: a `fatigue` div with the two dithered bands as one small repeating PNG. This deletes `makeSheet()` and its dependence on viewport size.
- Keep: bottom to top, the coarse 6px dithered edge, the header staying put, Back and Forward instant. All of that is right.

### S2. The monogram needs a header cut
`proof.css` line 41. At 42px high the stamen filaments are 0.9px wide and render as grey hairs at 1x. The letters hold. Paul asked for more lily, so do not fall back to the stamen-less `jpf-lily-small.svg` here.

- Draw a header cut: same letters, filaments about 6.5 units wide (they are 3.4), anthers about 1.4 times larger. Check it at 42px on a 1x screen.
- Raise the header mark to 48px high on desktop, 40px at 820 and below.
- Inline the SVG with `currentColor` instead of a CSS mask (no extra request, and it survives forced colours).
- Favicon: `jpf-lily-small.svg`. The ouroboros files retire.

### S3. The Oddhalls screenshot
I agree it is the weakest image: the only dark colour slab on the page, with a window radius and traffic lights baked in.

- On Home and the Projects index, give it the same treatment as the portrait: `data-dev="whole"`, at rest as dither, developed on hover, tap or focus. I ran this with `data-gamma=".55" data-local=".9"`. It reads as a 1-bit Macintosh application, the white "Lisbon" page carries it, and all of Home is then two-ink at rest. This is an exception to brandbook section 5 ("UI screenshots never dithered"); on the project page itself screenshots stay as they are.
- Trim about 0.7% from each edge of `design.png` so the corners are square.
- Ask Paul for an exported spread from Oddhalls made with his own concert photographs. A zine tool is best shown by a zine.

### S4. Let the last grain go sooner
`proof.js` `settle()`. After a full zigzag across the photograph most of it was developed, and bands of white speckle stayed on it, reading as dirt. Lower the threshold from 0.93 to 0.80 and finish after about a second of no input.

### S5. Touch
- Spread the pool on `pointerdown` for touch, not on `click`, with a passive listener. A thumb that lands on the photograph to scroll then leaves a developed pool behind, so phone visitors discover it without being told, and scrolling is untouched. Untested on a device.
- Pool radius 0.34 of the width (it is 0.26, about seven taps to finish).

### S6. Spacing and measure
- Every section has the same top margin (173px at 1440), so the three Now lines float in 330px of white. Give `.now` `margin-top: clamp(64px, 7vw, 104px)`.
- Ledger summaries run to 83 characters. Add `max-width: 60ch`.
- At 600–820 the ending h2 (33px) is smaller than the Thoughts titles above it (48px). Use `clamp(2rem, 6.2vw, 4.25rem)` at 820 and below.
- The P of the name sits 5px left of the text margin at 1440. Change `margin-left` from `-.05em` to `-.028em`. The right edge is already within 1.5px.

### S7. Hit areas at 390
Measured heights: header "Work with me" 26px, the mark 36px, caption link 17px, "All thoughts" 26px, "Full timeline" 21px, the programme link 21px, footer links 38px. They pass the 24px rule only by the spacing exception. Pad each to at least 44px high without moving the text; the header link first.

### S8. Small accessibility fixes
- The mobile menu's links are outside any `nav` (the `nav` is `display:none` at that width). Put the `<details>` inside a `nav`.
- `.odd a` wraps the year, title, summary and image, so the link's name is all of it. Link the h3 and stretch it over the row with a pseudo-element.
- The green button has no hover state. `background: var(--fatigue-700)` on hover (white on it is 10.4:1).
- Once a photograph is fully developed its button has nothing left to do. Set `aria-disabled="true"` then.

### S9. Folio and crop marks
- The folio order in the brandbook (02 Work with me, 03 Projects) still does not match the nav. Number in nav order: Home 01, Projects 02, Thoughts 03, Gallery 04, About 05, Now 06, Work with me 07. Child pages carry no folio.
- At 390 the top crop marks crowd the mark and Menu. Hide all four at 820 and below.

### S10. Set type
- Two-line and three-line titles cannot be split into masked lines without a GSAP plugin. Only the Home name and single-word index titles get per-line masks; article, project and set titles rise as one block.
- On the entry page of a session the h1 is hidden until the script and fonts arrive. Keep the rise on Home, but cut the fallback from 2,500ms to 1,200ms and the font wait from 900ms to 400ms (the font is preloaded).
- Add `onerror` to the script tag to drop `.js` at once if it fails. In my failed-load run every photograph was blank for 2.5 seconds.

## Leave alone

The builder ports these as they are.

- **The name.** One line at 821 and up, locked to both margins; two lines at 22vw below. Weight 700, width 84%.
- **The hero composition, including the empty column.** I disagree with the maker that it is weak. The peg does the same thing, and it is the only quiet area on a heavy first screen. Nothing goes in it. If Paul objects later, the fix is to set the three Now lines at the foot of that column, bottom-aligned to the photograph, and delete the Now section.
- **The dither.** Atkinson at 2px cells with tone lifted first. It looks printed, not filtered.
- **The develop mechanics.** Six stepped frames through a Bayer mask, the noisy wet edge, the single seed patch at 700ms, `sessionStorage` memory (12,288 characters for the hero, `all` for the rest), Enter to develop everything, colour photographs under reduced motion.
- **Phone order.** Name, photograph edge to edge, caption, intro.
- **The header.** Plain text links, Work with me as the one green underlined word, no fill, no border, not sticky.
- **Section scales.** Small "Thoughts" label over 62px titles, a 100px "Projects", a small "Now". The contrast is deliberate and it works.
- **Thoughts title sizes.** 62px on Home, 44px on the index.
- **Ledger rows** for projects without an image, and the rule that a row with no page is not a link.
- **The marker swipe**, including the way it runs line by line on wrapped titles.
- **Mono.** Dates, years, the caption and the folio only.
- **The lily drawing.** Six tepals, stamens, trumpets in side view, ink outline over a dithered green plate. It reads as lilies and as print, and it is not too heavy at 390.
- **Back and Forward.** Instant, scroll restored (checked).
- **Focus.** Order is logical and the 2px ring is visible on the photograph (checked).
- **Tokens.** All text pairs pass AA:

| Pair | Ratio |
|---|---|
| `ink` on `paper` | 20.18 |
| `ink-600` on `paper` | 8.66 |
| `ink-400` on `paper` | 4.92 |
| `fatigue-700` on `paper` | 10.44 |
| White on `fatigue` (button) | 6.19 |
| `fatigue-700` on `pollen` (hovered link) | 5.68 |
| `ink-600` on `pollen` (hovered caption) | 4.71 |
| `ink-400` on `pollen` | 2.67, so never put the marker under `ink-400` text |
| `ink-400` on `newsprint` | 4.35, fails; use `ink-600` there as the brandbook says |

## Where I disagree with the brandbook

| Section | Brandbook | This review |
|---|---|---|
| 9 | Dither twins at build time | Dither in the browser, cell snapped to device pixels (M4) |
| 6 | Large lily bed on every page | Full bed on Home, short bed elsewhere (M3) |
| 6 | Every page ends with email and the green button | Not on Thoughts, articles, Gallery or sets; not on Work with me pages, which end in their own form |
| 8 | Wipe 240 in, 360 out; reduced motion is a 120ms crossfade | 240 and 240; no sheet at all under reduced motion (S1, M7) |
| 8 | A cover follows the pointer on Thoughts | Removed; covers sit in their rows (M2) |
| 5 | UI screenshots never dithered | The Oddhalls image row rests as dither on Home and the Projects index (S3) |
| 5 | A tap spreads a pool | The pool starts on touch-down (S5) |
| 6 | Folio 02 is Work with me | Nav order; no folio on child pages (S9) |
| 3 | Display size `clamp(3.5rem, 11vw, 11rem)` | The mockup's larger name is right; update the brandbook to match |

Update `brandbook.md` and `decisions.md` before the build starts so the builder has one source.

## What will not survive ClientRouter

`proof.js` assumes every navigation is a full page load. Under `<ClientRouter />` the script runs once and the document is swapped under it.

| In the mockup | Why it breaks | Do this instead |
|---|---|---|
| Inline head script adds `.js`, `.wiping`, `.settype` | Inline head scripts do not run again, and the swap replaces the attributes on `<html>`, so `.js` is lost on the first navigation and the colour photograph flashes before its dither | Re-add `.js` in `astro:after-swap`. Move the `seen:` and set-type logic into the bundled script. `.wiping`, `.cover` and the `wipe` storage flag are not needed and go |
| `document.querySelectorAll('.dev')` at the top level | Runs once; photographs on the second page never get a canvas | Create `Dev` instances in `astro:page-load` |
| `ResizeObserver`, `setInterval`, `setTimeout` per image, never released | They pile up on detached nodes with every navigation | Keep them in a list; disconnect and clear in `astro:before-swap`, and kill tweens on outgoing nodes |
| Click handler sets `location.href` after the cover tween | ClientRouter owns clicks | In `astro:before-preparation`, skip when `navigationType === 'traverse'` or under reduced motion; otherwise wrap `event.loader` so it resolves when both the fetch and the cover tween are done. Clear the sheet in `astro:after-swap`. Add a timeout that always clears it |
| Sheet appended to `<body>` | The body is replaced | One sheet element in the layout with `transition:persist` |
| `pageshow` and `e.persisted` | No longer how Back works | Covered by the `traverse` check |
| `<html>` default animation | Astro would crossfade as well | `transition:animate="none"` on the root |
| Nothing | A persisted header keeps the old `aria-current`, the old wordmark and an open menu | Do not persist the header. It is static and swaps invisibly |
| The four existing page scripts (Thoughts filter, Projects filter, both gallery pages) | Bundled modules run once, so filters and the viewer are dead on a second visit | Wrap each in `astro:page-load` |
| GA4 `config` | Fires once | Check whether enhanced measurement already counts history changes before adding a manual `page_view`; do not double count |
| `?demo` and `?sheet` | Mockup only | Delete |

The event names, `event.loader`, `navigationType` and the root-attribute swap are from the Astro 5 view-transitions docs as I remember them. I did not run a ClientRouter build. Check each against the current docs before coding, as CLAUDE.md requires.

Prefetch: default strategy `hover`, plus `data-astro-prefetch="viewport"` on the six header links.

JS budget: GSAP core is 25.8 KB compressed (measured, 3.15.1) and `proof.js` is 8.3 KB gzip, about 5.5 KB once the bed, follower and sheet canvas go. With the router and the gallery script that lands close to 45 KB on Gallery pages. Measure it. GSAP is doing three tweens; it stays because Paul asked for it by name.

`proof.css` is unlayered. In the build its component rules go inside `@layer components`, per CLAUDE.md, or they will beat Tailwind utilities.

## Specs for the pages not mocked

Shared by every page: header as mocked; h1 in the `.title` style (uppercase, 700, width 84%, `clamp(3.25rem, 10vw, 9.5rem)`) for index pages only; one `ink` rule to open content; 12 columns; text on columns 1–5 or 1–7; footer links, bed, folio. Titles of things with their own name (essays, projects, sets, tiers) are sentence case at `clamp(2.5rem, 5.6vw, 5.25rem)`, weight 600, width 86%, leading 1.0, columns 1–10.

### Thoughts index
- h1 THOUGHTS. Under it the existing intro line in the `.who` style, columns 1–5.
- One row of topic filters as plain text links at body size, wrapping; the active one underlined 2px in `ink`. The Essays/Notes row stays hidden until a note exists.
- Rows as mocked (title 44px, date right in mono), plus the excerpt under the title: body size, `ink-600`, `max-width: 60ch`, 10px above.
- Rows with a cover: title and excerpt columns 1–7, the cover in columns 9–10 at 3:2 as the real image (it is under 400px, so no dither), date columns 11–12. Rows without a cover: title and excerpt run to column 9.
- 820 and below: cover full width above the title, then title, excerpt, date.
- Existing empty state and reset link. No topic words on rows.
- Topic pages use the same template with the topic as the h1.

### Article
- Title in sentence case. Under it one line: date in mono, then topics as `fatigue-700` links.
- Cover, if any: full content width, 3:2, `data-dev="whole"`.
- Body in Newsreader 20px on 1.6, `max-width: 64ch`, on the same left edge as the title. Only pull quotes break out, to column 9, in Newsreader italic at about 32px.
- The existing contents list moves to columns 10–12 as a plain list, `position: sticky`, hidden at 820 and below where the existing `<details>` stays.
- Body images are never dithered. Callout and Key takeaway blocks get an `ink` rule above and no box.
- End: the next essay's title at full title size as a link, the previous one as a ledger row, then Related as ledger rows. No green button.

### Projects index
- h1 PROJECTS, the intro line, kind filters as plain text (only kinds with entries).
- The Oddhalls image row first, as on Home (S3). Then every other project as a ledger row: year in mono column 1, title columns 2–4, summary columns 5–9, kind as a plain mono word columns 11–12 right-aligned.
- The year headings go; the year is in each row.
- Ends with the close (email and button).

### Project page
- Title, the summary in the `.who` style, the facts table as ledger rows.
- Body in Newsreader, 64ch. Screenshots at full content width, square corners, undithered, captions in mono beneath.
- Ends with the close.

### Gallery contact sheet
- h1 GALLERY and the intro line.
- Four strips, one per set, each opened by the set title (h2, sentence case, linked) and its description in the `.who` style.
- Real photographs, uncropped, on an `ink` ground with tight gutters and frame numbers in white mono. No dither.
- The loupe: a 2x circle on fine pointers only, drawn from the thumbnail already loaded (no extra request), `pointer-events: none` so a click still opens the viewer. This is the one radius on the site.
- Keep the density buttons; no number readout. No green button.

### Gallery set and viewer
- Title in sentence case, description beneath. The first photograph is full width and `data-dev="whole"`; the rest are real.
- Sequence by index, repeating: one full width; a pair on columns 1–6 and 7–12; one on columns 5–12 with its caption at the foot of columns 1–4; one on columns 1–8 with its caption in columns 9–12. Portrait frames take half width.
- Paul's captions are printed, in mono 13px `ink-600`.
- Viewer: keep the existing logic. `ink` ground, the photograph contained, caption and frame number in white mono beneath, plain text Previous, Next and Close. No sheet between frames; swap in 120ms.

### About
- h1 in the `.title` style. Bio in Newsreader on columns 1–6; portrait on columns 8–12, `data-dev="whole"` (it will already be developed if the visitor developed it on Home).
- Experience as ledger rows: period in mono columns 1–2, role columns 3–6, organisation and line columns 7–12.
- "How I work": heading on columns 1–3, content on columns 4–12.
- Ends with the close. A pull quote lifted from the bio is new presentation of his words; ask Paul first.

### Now
- h1 NOW, the intro line, "Last updated" and its date in mono.
- Each year as a large numeral (the "Projects" heading style). Entries: date in mono columns 1–2, title at 1.75rem and body at body size on columns 5–10. White ground, no strip, no tint.
- Recommend cutting "End of timeline — go build something cool." and recording it in `decisions.md`.
- Ends with the close.

### Work with me, programme and tier pages
- The lo-fi review's programme-sheet skeleton: heading on columns 1–3, content on columns 4–12, one `ink` rule per section, no sticky headings.
- Statistics as sentences in Newsreader at about 28px with the source beneath. Tables at 16–17px, the tier name at h3 size with "Tier N" on the same line; at 820 and below each tier stacks into rows.
- "Tier 1 · 1 day" goes below the promise, not above the h1.
- Form: underlined fields, no box. Its submit is the page's one green fill. These pages do not get the Home close.
- In the header, "Work with me" turns `ink` with the same underline while on these pages.
- No motion beyond the page wipe.

### 404, thanks, colophon, sitemap
Title and body on the shared skeleton. Short bed. Nothing else.

## Instructions for the build agent

1. Start at `plan.md`: add the v4 tasks there, and update CLAUDE.md and `spec.md` where the brandbook replaces v3 rules (palette, fonts, client JS, animation library). Update `brandbook.md` and `decisions.md` with the changes in this review first.
2. Port `proof.css` and the Home markup as mocked, with M1–M9 and the Should list applied. Do not redesign anything under "Leave alone".
3. Tokens go in Tailwind `@theme`; component rules inside `@layer components`.
4. Fonts: self-host Bricolage Grotesque with the width axis (check which fontsource file carries `wdth` and `opsz`), Newsreader, IBM Plex Mono 400 only. Preload Bricolage Latin. Add the size-adjusted fallback face.
5. Write one bundled script: GSAP core, `Dev`, the wipe, set type. Everything page-level is created in `astro:page-load` and released in `astro:before-swap`. Follow the ClientRouter table exactly.
6. Prototype the wipe on two real pages before building the rest. If it cannot be made smooth, fall back to an instant swap and say so.
7. Keep the dither at runtime with the cell snapped to device pixels. Do not generate twins.
8. Export the two lily bed PNGs once and commit them. No canvas in the footer.
9. Remove `.follow` and its script. Covers go in rows.
10. Photographs: reserve the aspect ratio, `fetchpriority="high"` on the Home hero only, and start the seed pool only after the image has decoded. Initialise images below the fold when they come within one viewport (lazy setup, not a scroll animation).
11. Every page must read complete with scripts blocked: photographs in colour, bed present, menu working, filters showing everything. Test it with scripts actually disabled; I could not.
12. Under reduced motion: no sheet, no set type, no marker or press animation, photographs developed.
13. Rewrap the four existing page scripts in `astro:page-load` and check each on a second visit.
14. The email address is absent from the mockup on purpose (a privacy hook blocked it). Take it from the existing `EMAIL` constant in `src/pages/index.astro`; "Email" in the mockup is a placeholder, not a label.
15. Verify, and report numbers: JS per page type (limit 45 KB gzip), no horizontal overflow at 320, 390, 768, 1024, 1440 and 1920, one h1 per page, axe clean, a real phone, Safari, Firefox, and Windows at 125%.
16. Build passes, `astro check` passes, tests pass. Nothing is pushed.

## For Paul

- The ending now drops the three mode sentences and the "first call" line from Home (M1).
- Whether `heroWho` keeps "working in Metro Manila, Clark, Cebu and online".
- An Oddhalls spread made from his own photographs (S3).
- Cutting "End of timeline — go build something cool."
- A pull quote on About.
- Everything already listed at the foot of `decisions.md`.
