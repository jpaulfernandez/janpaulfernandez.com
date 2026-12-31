# Brandbook — janpaulfernandez.com v4, "Proof"

Written 2026-12-26 from Paul's brief; revised the same day after the lo-fi review (`reviews/lofi-review.md`), Paul's feedback and the hi-fi review (`reviews/hifi-review.md`). The hi-fi mockup in `mockups/hifi/` and the hi-fi review's "Leave alone" list are the visual reference; this file is the rules. This is the source for the mockups and the build. Where it disagrees with the v3 rules in CLAUDE.md (palette, no animation library, zero JS), this file wins: Paul asked for the change. Content and IA do not change. Calls made on Paul's behalf are listed in `decisions.md`.

## 1. Idea

The site is a **proof**: a self-published zine laid out on a light table before it goes to print. White paper, one black ink, one spot colour. Nothing on it is trying to sell; it is Paul's work, shown the way he would hand it to you.

Three things carry the idea, and nothing else is allowed to:

1. **Two inks.** Ink black and fatigue green on white, like a two-colour riso job.
2. **Develop.** Photographs rest as 1-bit dither and the visitor develops them into the real photograph. What has been developed stays developed for the session, so the site turns from 1-bit to colour as someone explores it.
3. **The page.** Crop marks, a folio number, a column grid you can feel. Moving between pages is a short dithered wipe.

What it is not: a SaaS landing page, a funnel, a dashboard, a scrapbook. No pill nav, cards with shadows, gradients, glows, glass, badges, chips, kickers, counters or helper text. And no tilted photos, polaroid borders, scatter, tape or drag: Paul rejected the print pile. Every image sits square to the grid with no border.

## 2. Colour

Base is white and black. Green is the only brand colour. Pollen is a highlighter, not a colour scheme.

| Token | Hex | Use |
|---|---|---|
| `paper` | `#FFFFFF` | The ground. |
| `newsprint` | `#F3F1EA` | Alternate ground, at most one block per page. Not used on Home. |
| `ink` | `#050517` | All headings, body, nav, rules that need weight. The darkest value; no pure black. |
| `ink-600` | `#4A4A5C` | Secondary reading copy (8.6:1). Also dates on any tinted ground. |
| `ink-400` | `#6F6F82` | Dates, folios, frame numbers, on white only (4.9:1). |
| `fatigue` | `#5A6638` | The spot colour: fills, display words, the page wipe, the footer lilies (6.2:1 on white; white type on it passes AA). |
| `fatigue-700` | `#3A4326` | Green at text size: inline links, the header's Work with me link, focus ring (10.4:1). |
| `fatigue-200` | `#CDD3B8` | Hairlines and crop marks. |
| `fatigue-100` | `#EEF0E4` | Tinted ground, at most once per page. |
| `pollen` | `#E8B931` | Highlighter only: `::selection`, the marker swipe under a hovered link, the lily's stamen in the logo. Never text, never a fill larger than a line of type. |

Rules: one solid green fill per page, and it is the Work with me button at the end of the page. Photographs are the only other colour on the site, which is why everything else stays two-ink.

## 3. Type

Three families, self-hosted through fontsource. The builder verifies package names against npm before installing.

| Role | Family | Notes |
|---|---|---|
| Display, headings, nav, UI, short copy | **Bricolage Grotesque** (variable: opsz, wdth, wght) | Headlines at wght 600–700, wdth 85–90, tight leading (0.92–1.0), tracking −0.02em. Uppercase only for the home name and page titles. |
| Long reading: article bodies, About body, pull quotes | **Newsreader** (variable, opsz) | 19–20px, leading 1.6, measure 64ch. |
| Dates, folios, frame numbers, photo captions, code | **IBM Plex Mono** 400/500 | 12–13px, tracking 0.02em. Dates, numbers and photo captions; never body copy. |

Scale (fluid, clamp): the Home name spans both margins on one line at 821px and up (about 15.75 container-inline units, sized in `cqi`, weight 700, width 84%) and sets on two lines below; index page titles `clamp(3.25rem, 10vw, 9.5rem)` uppercase; titles of named things (essays, projects, sets, tiers) `clamp(2.5rem, 5.6vw, 5.25rem)` sentence case, weight 600; h2 `clamp(1.75rem, 3.5vw, 3rem)`; h3 1.375rem; body 1.0625rem; mono 0.8125rem. One h1 per page. Section scales differ on purpose: not every section heading is the same size.

## 4. Logo

A **JPF monogram that reads as a lily**: the three letters drawn as opening tepals. The J's stem ends in a recurved tepal and its hook is a lower outer one; the P is the tall central bud and its stem runs on below as the stalk; the F's two arms are the matching tepals on the right. Paul chose this construction on 2026-12-26 and asked for it to be pushed further toward a lily (more recurve, stamens).

- One colour: `ink`. Two-ink version: letters in ink, the P's counter (the stamen) in `pollen`.
- Reversed on `ink` and on `fatigue`.
- Three cuts: the full mark at 48px and up; a header cut with heavier stamens (`jpf-lily-header.svg`) at 40–48px; the stamen-less small cut (`jpf-lily-small.svg`) for the favicon.
- Clear space: one stem width on every side.
- The wordmark beside it is "Paul Fernandez" in Bricolage Grotesque 600.

Masters live in `docs/v4/logo/` (`jpf-lily.af`, `jpf-lily.svg`, `jpf-lily-two-ink.svg`). The old ouroboros logos retire.

## 5. Image treatment

- **Rest state: 1-bit dither**, for photographs shown at about 400px wide or more. The dither is drawn in the browser on a canvas over the real image (Atkinson, ink on white, 2px cell; tone normalised first so dark stage shots do not go solid ink). The cell is snapped to whole device pixels at every width; a pre-rendered twin scaled to a fluid width shows a plaid lattice, so there are no build-time twins.
- **Develop.** Hover, focus or tap develops a photograph: the dither dissolves out in six stepped frames of an ordered (Bayer) mask over 480ms. It stays developed, and the site remembers it for the session (`sessionStorage`), so coming back to a page shows what was already developed.
- **The Home hero** is the one place where developing is by hand: one large photograph on columns 5–12, bleeding off the right edge. The pointer works like developer on paper; wherever it passes, the grain breaks into the real photograph and stays. On arrival one patch develops by itself around the brightest part of the picture, then stops; that is the only hint. On touch a pool spreads from the finger on touch-down, through a passive listener, so scrolling is never trapped and a thumb that lands on the photograph to scroll leaves a developed pool behind. The photograph is a button for keyboards: Enter develops all of it. A mono caption under it links to its gallery set. The photograph is a crop of frame 14 of the HONNE set (`src/assets/home-hero.webp`), and the patch that develops first is the guitarist's glasses.
- **Never dithered:** the gallery index and set grids (small frames turn to speckle), the gallery viewer, article body images, screenshots on a project's own page. The Oddhalls image row on Home and the Projects index does rest as dither, so those pages are two-ink at rest.
- **Contact sheet.** The gallery index is a contact sheet of real photographs: tight grid, `ink` gutters, mono frame numbers. A loupe (circular 2x magnifier) follows a fine pointer; that is the play there.
- **No borders, no rotation, no shadows** on any image.
- **The Thoughts list** (and topic pages) shows a picture on every row: the essay's cover, or else its share card. Share cards are lilies on `fatigue-100` over a green edge.
- **Rows without images** (projects) are a designed row type, not a hole: a text ledger row (title, year in mono, one line). Nothing is ever a placeholder box.

## 6. Page furniture

- **Grid:** 12 columns, 24px gutter, page margin `clamp(20px, 4vw, 56px)`, max width 1440px. Text blocks sit on columns 1–5 or 1–7; images take the rest. Asymmetry is the default, as in the reference.
- **Crop marks:** two marks at the top corners of the page frame (the lily bed bleeds off the bottom), 1px `fatigue-200`, static.
- **Folio:** in the footer line after the copyright, mono, page number only, in nav order (`01` Home, `02` Projects, `03` Thoughts, `04` Gallery, `05` About, `06` Now, `07` Work with me). Child pages carry no folio. Crop marks hide at 820px and below.
- **Rules:** 1px `ink` to open a section, 1px `fatigue-200` between rows, including the large essay rows on Home, where the rule sits centred in the gap between titles and there is none above the first row or below the last. No boxes. Radius 0 everywhere except the loupe.
- **Timeline:** Now on Home and `/now/` share one device: a vertical 1px `fatigue-200` spine to the left of the titles, with a 9px square node per entry, solid `ink` for the newest and `paper` with a 1px `fatigue` outline for the rest. Home shows the newest three, dates left of the spine and the newest title larger, and its spine runs on past the last node toward Full timeline; at 820px and below the date sits above the title and the spine is at the left edge.
- **Header:** monogram left (with the wordmark on every page except Home, where the name is already the h1); plain text links right. "Work with me" is last, set apart, in `fatigue-700` with an underline: a link, not a filled button (it turns `ink` on the Work with me pages). No border, no blur, not sticky. The wordmark text hides at 820px and below.
- **Footer:** elsewhere links as plain text, then a dithered lily bed across the bottom (ink and fatigue) as a static PNG: the full bed on Home, a 300px short bed on every other page. The bed is the last thing on the page: nothing sits below it.
- **Sprigs:** a single small lily stands on an ink rule in the space above a section, at the right (`.sprig`, `.sprig-open`, `.sprig-bud` in `global.css`; art and generator in `docs/v4/florals/`). Same two inks and same drawing as the footer bed, one art pixel to one CSS pixel, still, and never over text. At most three on a page. On the dense pages (`.part`) they show above 1100px only. At 820px and below only the bud shows, and only where the space above the rule is empty. The gallery, the sets and the thanks page have none.
- **Page ending:** Home, Projects, project pages, About and Now end with the same plain close: the green Work with me button, then the email address. Thoughts, articles, Gallery and sets have no close. Work with me, program and tier pages end in their own form or existing button, which is that page's one green fill.

## 7. Copy rules

- No kickers, eyebrow labels, badges, chips, counters, tooltips, or "opens in new tab" asides. Screen-reader labels stay, visually hidden.
- Metadata is a date or a year in mono. Type and topic appear as plain words only where they are a filter.
- Filters are plain text links; the active one is underlined in ink. A filter with nothing in it is not shown.
- Existing copy is reused verbatim. No new marketing copy is written; anything new is listed in `decisions.md` for Paul.
- **Home** leads with the person: the h1 is the name, `heroWho` is the intro. Order: hero > Thoughts (3) > Projects (3) > Now (3) > one ending. The ending is `heroStatement` as its heading (columns 1–7) with Paul's portrait beside it (columns 9–12); one row of four plain links (With you, For you, Advising, AI-Resilient Organisation); then the Work with me button and the email. The mode sentences, the six program steps and the "first call" line are not repeated on Home; they stay on Work with me and the program page.
- Main CTA everywhere: **Work with me** (to `/work-with-me/`). Program and tier pages keep their own existing button labels; those are content.

## 8. Motion (GSAP)

Motion is how the paper behaves. Four behaviours, each with one job:

| Behaviour | Where | Spec |
|---|---|---|
| **Wipe** | Every forward navigation | A `fatigue` sheet with a dithered leading edge crosses the page once, bottom to top: it covers in 240ms (`power2.in`) while the next page (already prefetched) loads, the swap happens when both are done, and it clears in 240ms (`power2.out`). The sheet is a CSS element, not a canvas. Header stays put. Back and forward are instant, with scroll restored. |
| **Set type** | First view of a page in a session | The Home name and single-word index titles rise line by line from a mask, 480ms `power3.out`, 60ms stagger, starting as the sheet clears; longer titles rise as one block. Nothing else on the page animates in. On a repeat view the page is simply there. |
| **Develop** | Photographs | Section 5. Stepped, not smooth: six frames over 480ms. |
| **Handle** | Links, buttons | Links get a pollen marker swipe left to right (240ms), never under `ink-400` text. The button presses 2px (120ms) and darkens to `fatigue-700` on hover. Nothing follows the pointer except the gallery loupe. |

Rules: durations 120 / 240 / 360 / 480ms only. No parallax, no scroll-jacking, no pinned sections, no looping animation, no scroll-triggered entrances, no custom cursor (the loupe is the one exception, gallery only). `prefers-reduced-motion`: no sheet at all (the page simply swaps), set type is off, marker and press do not animate, photographs show developed.

## 9. Engineering consequences

These replace the v3 client-JS rule in CLAUDE.md.

- Astro `<ClientRouter />` drives navigation with its default animation turned off; GSAP animates the sheet around the swap (cover during `astro:before-preparation`, clear after `astro:after-swap`). Prefetch on hover and for links in view, so the second page of a session is already there. The sheet is one persisted element in the layout; the header is not persisted. Prototype the wipe first; if it cannot be made smooth, fall back to an instant swap and say so.
- One shared script: GSAP core only. No ScrollTrigger and no Draggable. It loads once and persists across navigations; page-level behaviour is created on `astro:page-load` and cleaned up on `astro:before-swap`.
- Dither and develop run in the browser (`Dev` in the mockup's `proof.js`): a canvas over the real image, cell snapped to device pixels, set up lazily when an image comes within one viewport. Test on a mid-range phone.
- Budget: ≤ 45 KB gzip of JS on any page, no UI framework. React stays in the Keystatic admin only.
- Every page reads complete with scripts blocked: hidden resting states live only behind the `.js` class, and without JS photographs show developed.
- Static output, JSON-LD, RSS, sitemap, llms.txt, OG, redirects and the content schemas are untouched apart from re-theming the OG image.
- One h1 per page, landmarks, visible focus (2px `fatigue-700`), WCAG AA.
