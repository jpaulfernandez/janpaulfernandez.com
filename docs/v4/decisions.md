# v4 decisions made for Paul

Paul said on 2026-12-26 that he is not watching the session and will go with the recommendation on open calls. Each call is listed here so he can overrule it. "Paul" means he decided it himself.

| # | Decision | Who | To undo |
|---|---|---|---|
| 1 | The tilted, bordered print pile is gone everywhere. Images are square to the grid, no border. | Paul | — |
| 2 | Home hero is one big dithered photograph the visitor develops with the pointer. | Paul | — |
| 3 | Logo: letters as opening tepals, pushed further toward a lily. | Paul | — |
| 4 | Home h1 is the name; `heroWho` is the intro; `heroStatement` moves down to head the Work with me ending. | Recommended | Swap the two in the Home template. |
| 5 | Home order: hero, Thoughts, Projects, Now, one ending. | Recommended | Reorder sections in the Home template. |
| 6 | The six program steps are not repeated on Home (they stay on Work with me and the program page). Home keeps one linked line to the program. | Recommended (reviewer) | Re-add `ProgramSteps` to the Home ending. |
| 7 | Header "Work with me" is a green underlined text link, not a filled button. The one solid green button is at the end of each page. | Recommended (reviewer) | One class on the header link. |
| 8 | "Book a scoping call" in the header becomes "Work with me" (to `/work-with-me/`). | From Paul's brief ("Main CTA is work with me or consult") | Change the label and href in the header. |
| 9 | Removed as badges, counters or micro-copy: essay/note label and reading time on lists and articles, topic chips on thought rows, thought counter, "N photographs · N sets", set photo counts and tags, the "Right now" badge, kickers ("Three ways to work", "Program"). | From Paul's brief | Each is a line in its template. |
| 10 | Kept as metadata: dates, years, article topic links (they are navigation), project kind where it is a filter, tier label and duration. | Recommended | — |
| 11 | Filters with no entries are hidden (there are no notes yet, so "Notes" does not show). | Recommended | Remove the count check. |
| 12 | Gallery index and set grids show real photographs, not dither; dither is for images about 400px wide and up. | Recommended (reviewer's test: small frames turn to speckle) | — |
| 13 | Projects without a cover are text ledger rows. Only Oddhalls has an image today. | Recommended | Add covers in Keystatic and the row becomes an image row. |
| 14 | Page wipe is fatigue green, 240ms in and 240ms out; Back and Forward are instant; no sheet under reduced motion. | Recommended (hi-fi review) | Tokens in the transition script. |
| 15 | Fonts: Bricolage Grotesque, Newsreader, IBM Plex Mono replace Fraunces, Inter, JetBrains Mono. | Recommended | — |
| 16 | Home's ending drops the three mode sentences and the line "Not sure which of these you need? That's what the first call is for." They stay on Work with me. Home shows one row of four links: With you, For you, Advising, AI-Resilient Organisation. | Recommended (hi-fi review: the ending read as a services list) | Restore the mode rows in the Home ending. |
| 17 | No cover follows the pointer on Thoughts; covers sit in their rows. | Recommended (hi-fi review: it overlapped titles at 1024) | — |
| 18 | The Oddhalls screenshot rests as dither on Home and the Projects index and develops like a photograph. On its own project page it is shown as it is. | Recommended (hi-fi review) | One attribute on the image. |
| 19 | Dithering happens in the browser, not at build time. With scripts off, photographs simply show in colour. | Recommended (hi-fi review measured a lattice artefact with pre-rendered twins) | — |
| 20 | The full lily bed is on Home only; other pages get a short bed. | Recommended (hi-fi review) | Swap the image in the footer. |
| 21 | Folios follow nav order; Work with me is 07. | Recommended | — |
| 22 | "End of timeline — go build something cool." on Now stays. The reviewer suggested cutting it; it is Paul's own line and reads as him. | Recommended (against the reviewer) | Delete the line in `now.astro`. |
| 23 | No pull quote is added to About. | Recommended | — |
| 24 | One new piece of wording: the screen-reader label on a dithered photograph, "Develop the photograph." It is not visible. | Needed for accessibility | Edit the label. |
| 25 | About's Connect section is gone; the page ends with the same close as the others. This drops the sentence "I work with teams three ways: with you, for you, or as an adviser." (it was drafted for v3 and never approved) and a second LinkedIn link (still in the footer). | Recommended (build stage B) | Add the sentence above the close in `about.astro`. |
| 26 | Articles no longer show a byline or the "← Thoughts" link; the author stays in the structured data and Thoughts is in the header. | Recommended (build stage B) | Restore in `ArticleLayout.astro`. |
| 27 | Project pages no longer show visible breadcrumbs; the breadcrumb structured data is unchanged. | Recommended (build stage B) | Restore `Breadcrumbs` in `projects/[slug].astro`. |
| 28 | In essays, diagrams and tables (PNG images) run wider than the text column so their small type stays readable; photographs hold the measure. | Recommended (build stage B) | `ProseImage.astro`. |
| 29 | The display font file is the 146 KB one that carries optical size, width and weight together; the 88 KB width-only file loses the display drawing. | Recommended (build stage A) | Swap the import and preload. |
| 30 | The page ends on the lilies, with no white strip below them (Paul, 2026-12-31). To allow that, the folio moved up beside the copyright and the two bottom crop marks went. | Paul asked for the strip to go; the folio and crop mark calls are recommended | Restore the folio row and `.bl`/`.br` in `BaseLayout.astro`. |
| 31 | Small lilies stand on some section rules, up to three a page, from the same drawing as the footer. | Paul asked for a subtle floral element throughout; the form and places are recommended | Remove the `sprig` classes. |
| 32 | Every row on the Thoughts list and topic pages has a picture: the cover where there is one, else the share (OG) card. | Paul asked for the OG image; keeping the two covers instead of their text cards is recommended | In `PostListItem.astro`, always use `card`. |
| 33 | All share cards now have lilies on a pale green ground, so they work as pictures in the list. | Recommended | `bgImage` and `border` in `src/pages/og/[...route].ts`. |
| 34 | The Home hero is a crop of HONNE frame 14: the same guitarist as the photograph Paul sent (frame 12), which he asked not to use directly. | Paul asked for one like it; the frame and crop are recommended | Swap `home-hero.webp`. |

## Still Paul's to supply or confirm

- Covers or screenshots for Eyelicium, PHVote 2019, PHVote 2022, Anakloud, PSBank account opening and the Rappler CMS migration; covers for the four essays that have none.
- Whether the repeated "Enquire" links on Work with me can be reduced.
- An Oddhalls spread exported with his own concert photographs would suit the Home project row better than the current app screenshot.
- The email address could not be written into new files by the agents (a privacy hook on this machine blocks it). The build reuses the existing constant; check that it shows where expected.
- A cold read of the logo by someone who has not been told what it says.
- GA4: navigation between pages is now client-side. In GA admin, check that enhanced measurement counts browser history changes; if it does not, only the first page of a visit is counted and a manual page_view is needed.
