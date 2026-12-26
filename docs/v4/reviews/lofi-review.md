# Lo-fi review: v4 "Proof"

Reviewed 2026-12-26: all 13 desktop frames, the four mobile frames, the annotations, `brandbook.md`, the live v3 Home and the reference. I also ran a rough 2px Atkinson dither over eight of Paul's gallery photographs, his portrait and one essay cover, because the direction depends on how those look.

Interaction, motion and timing comments are judged from the written spec. Nothing in the wireframes moves yet.

## Verdict

The structure is sound and the type direction is right: the condensed grotesk name does the job the reference's name does. But this is a tidy editorial template, not yet Paul's zine. Remove the pile and what remains is ruled rows, h2s and dashed boxes. The play is concentrated in one hero widget and one gallery loupe, with nothing between them.

Three things need to change:

1. Replace the pile with one verb, **develop**, that the visitor performs and the whole site remembers.
2. Design for the images Paul has: 95 photographs, one illustrated project, two essay covers.
3. Shorten the selling on Home and lighten the page turn.

## What replaces the print pile

Paul has rejected the pile. That also removes the rotated bordered set covers (frame 9, marker 4), the set cover (frame 10), the About portrait print (frame 11), the tilted cover on Thoughts (frame 7), brandbook section 5 "Print", and the draggable prints and straighten-and-lift in section 8. Draggable leaves the JS budget. Every photograph now sits square to the grid with no border and no tilt.

### A. Develop it yourself (my pick)

One large photograph, square, cols 5–12 and bleeding off the right edge, at rest as coarse 1-bit dither. The pointer works like developer on paper: wherever it passes, the grain breaks into the real photograph and **stays** developed. Rub a corner or work the whole sheet.

- **Discovery without helper text:** on arrival one patch develops by itself, around the brightest part of the picture, then stops.
- **Touch:** a tap spreads a pool from the finger. No dragging, so scrolling is never trapped.
- **Keyboard:** the photograph is a button with a visually hidden label; Enter develops all of it.
- **Reduced motion:** the photograph is shown developed.
- **Memory:** what you developed is still developed when you come back to Home in the same session.
- **Caption:** the set title in mono, linked to its set ("Daniel Caesar at Wanderland"). This matters: Home currently has no link to the Gallery outside the nav.
- **Picture:** `daniel-03`, the rainbow flare arch. It holds as a graphic shape in 1-bit and its colour is the reward. `wanderland-02`, the red suit and yellow guitar, is the alternate. Avoid `bini-01` and `honne-01`: at small dither sizes they turn to noise.
- **Build:** a low-resolution mask canvas thresholded through a Bayer matrix over two images. Prototype on a mid-range phone before committing.

### B. The contact strip

One uncut strip of 6–8 frames across the full width, square, ink gutters, frame numbers. Moving along it brings that frame up large above, like choosing a negative on a light table. It is honest to how photographers work, but it is close to a carousel and it uses up the Gallery's idea on the first screen.

### C. The one-sheet zine

The hero is the unfolded sheet of an eight-page zine, panels in printer's order, some upside down. Pressing it folds the sheet into a booklet whose pages are the site's sections. It is the most zine of the three and the riskiest: upside-down type, a second navigation competing with the first, and difficult at 375px. It would make a good printed card or colophon page.

**Why A.** The reference works because the visitor leaves marks: flowers planted in a field. A is the darkroom equivalent. It uses dithering for a reason, shows Paul's photography first, needs one image instead of four, and extends to every page. B is a viewer and C is a stunt.

## Must fix before hi-fi

**1. Remove the pile and every descendant.** Frames 1, 7, 9, 10, 11, M1, M3. Use option A on Home; square, unbordered images elsewhere.

**2. Make "develop" the site-wide idea and give it memory.** Brandbook section 5 resets on leaving the page. Keep developed state for the session instead, so the site moves from 1-bit to colour as someone explores. That rewards the fifth page as well as the first. No counter and no message; people will notice.

**3. Stop dithering the Gallery index at rest.** Frame 9. At 8 across a frame is about 145px wide, which at a 2px cell is roughly 70 dots. In my test the crowd and stage shots became black speckle. Ninety-five of those is a wall of noise covering the work Paul most wants seen, and it doubles the image requests. Show real photographs on the sheet; the loupe is the play there. Dither needs size: use it at about 400px wide and up, chosen per picture. The annotation (develop row by row on scroll) and the brandbook (develop on hover) also disagree; this settles it.

**4. Cut the holes.** Frames 1, 5, M1. Two of Home's three project rows and six of seven on Projects are empty boxes. Make image rows and text rows two designed row types, described under "Rows without images". The hi-fi must use only images that exist.

**5. Home still ends as a funnel.** Frame 1, markers 7 and 8. About 1,550px of a 5,400px frame is selling: statement, three modes, program headline, program paragraph, six steps, "See the program", a second closing headline, email, a big green button. That is a landing page attached to a portfolio.
   - Make it **one** ending: `heroStatement`, the three modes as plain lines, one linked line for the program, then email and Work with me.
   - The six steps already appear on Work with me and on Program, so drop the repeat from Home. This removes repeated content, so **Paul must approve it**.
   - "Not sure which of these you need?" can stay as body text beside the email, not as a second display headline.

**6. Paul's face has disappeared from Home.** The live Home has his portrait; frame 1 has none, though the brief is "more personal" and "maintain the current content". Put it beside `heroStatement`, where the right half of the frame is empty. It dithers very well.

**7. Lighten the page turn.** Frame 13 and brandbook section 8. 360ms in, 360ms out, then a 600ms headline is about 1.3 seconds per click before stagger. See "Motion".

**8. Fix the conflicting specs before anyone builds from them.** Frame 13 draws an **ink** sheet at 320ms; the brandbook says **fatigue** at 360ms. Frame 1 has 400ms and 200ms, neither on the allowed list. Frame 13's note cites a 120/240/480/720 list that is no longer in the brandbook.

## Should fix

**9. The header CTA is a SaaS signature.** All frames. I disagree with the brandbook: a filled button at the top right of every page is the most template-like element left. Set "Work with me" as a text link like its neighbours, in `fatigue-700` with a heavy underline, and keep the solid green fill for the end of the page. It is still last in the nav and the only green word. On frames 2–4 the button also points to the section you are in, with an odd ink bar under it; a text link fixes that too.

**10. The name appears twice on Home.** Frames 1 and M1 stack the wordmark on the same words at 141px. On Home show only the monogram. On mobile that also frees room for Work with me beside Menu.

**11. Give each inner page a reason to exist.** The journey goes flat straight after Home:

| Stop | Now | Moment |
|---|---|---|
| Home → Thoughts | A list, with a hover cover that works on 2 of 6 rows | Drop the follower. Large type, marker swipe, the two real covers set in their rows |
| Thoughts → article | Sheet covers everything | The clicked title travels to become the article's h1 |
| Article | Correct, silent, right third empty | Contents list and notes in cols 10–12. At the end, the next essay's title at full h1 size, so turning the page is the ending |
| Gallery | Loupe | Keep the loupe. Make the sheet uncropped and grouped by set |
| Set | Twelve equal boxes | Sequence it like a zine: one full-width, a pair, a single with white space. Print Paul's captions |
| About | A CV | Portrait develops under the pointer, as on Home. Set "honestly, part of me hates it" as a pull quote from the existing copy |
| Work with me | A long form | No trick. Calm is right here |

**12. The Gallery buries its sets.** Frames 9 and M3. Sets come after 95 undivided frames: about 2,000px down on desktop and, at 3 across, roughly 4,700px on a phone. Break the sheet into four strips, each opened by its set title and description, linked. The separate Sets grid then becomes unnecessary.

**13. Paul's captions are hidden.** Frame 10 leaves them to alt text and the viewer. "Shot from the back half of the field on a 50mm, which is why most of these are silhouettes and I've made peace with it" is the voice the site needs. Print descriptions large and selected captions beside pictures.

**14. Filters outweigh the content.** Frames 7 and M2: twelve filter links in two rows for six posts. All six posts are essays, so "Notes" leads to an empty state. Hide the type row until a note exists, using the Projects rule ("only kinds with entries"), and keep one topic row.

**15. Every section weighs the same.** Frames 1–4, 11. Rule, h2, rule, rows, repeated. The heading is often ruled above and below. Use one ink rule to open a section and vary scale: on Home, Thoughts should be large, Projects one big image plus a ledger, Now three small lines.

**16. Alignment drifts.**
   - Frame 8: four left edges (title col 1, body col 3, quote col 2, meta wider than body). Put title and body on one edge; only the quote breaks out.
   - Frame 3: headings sit above content, then left of it, then above again.
   - Frame 11: the bio runs to within about 20px of the portrait. End text at col 6 and start the portrait at col 8.
   - Frame 3: "Bundles" collides with the add-ons line. Frame 4: "Prices are by quote" collides with "Part of".

**17. Drop the perforated Now strip.** Frame 12. Sprocket dots on a grey panel are the same costume as the tilted prints, and it resembles printer paper more than film. Use plain white with large dates. `ink-400` dates on `newsprint` are also 4.35:1 (4.26:1 on `fatigue-100`), below AA.

**18. Case is inconsistent.** Uppercase for the name and index titles only. Sentence case for anything with its own title, including sets: "BINI: Asiya", not "BINI: ASIYA".

## The dense pages (frames 2, 3, 4)

Treat them as the zine's printed insert: a programme sheet. The interest comes from typesetting.

- **One skeleton throughout:** heading in cols 1–3, content in cols 4–12, one ink rule per section. No sticky headings.
- **Turn the four statistics into sentences.** Huge percentages in a 2×2 grid are the standard SaaS proof block. The copy already reads as prose: "78% of Filipino employees across 13 industries use AI in their daily work." Set the four in Newsreader at about 28px with the source under each in small text. Every word, sponsor line and link stays.
- **Raise the tables.** They are drawn at 14px. Use 16–17px, with the tier name at h3 size. "Tier 0" goes on the same line as the name, not above it as a label.
- **Ask less often.** Frame 2 has three "Enquire about this" links and five table "Enquire" links above the form itself. Link the tier names to their pages (they are unlinked in frame 2) and keep one enquiry link per section. Paul to confirm.
- **Founding clients:** no tint. A rule and a normal heading; the offer is strong enough as text.
- **The form:** keep the underlined fields. Remove the outer box and its crop marks, which contradict "no boxes".
- **Tier pages:** "Tier 1 · 1 day" sits above the h1, so it is still a kicker. Move it below the promise.
- **Motion:** none beyond the page transition.

## Rows without images

- **Projects, image row:** Oddhalls only. Text cols 1–4, screenshot cols 5–12, large.
- **Projects, ledger row:** year in cols 1–2, title at h2 size in cols 3–7, summary in cols 8–12, about 120px tall. This removes the five year headings that currently organise seven items.
- Lead with the image row, then let the ledger run dense. One picture followed by a tight list looks deliberate; six gaps look unfinished.
- Rows with no page or link stay plain: no arrow, no hover.
- **Thoughts:** essays with a cover show it square in cols 10–12, permanently. Essays without one let the title run across cols 3–12, larger. The change in line length gives the page rhythm.
- **Ask Paul for real artefacts:** an Eyelicium screenshot (the site is live), archived PHVote 2019 and 2022 result pages, an Anakloud screen if it can be shown. Rows switch type when a cover arrives.

## Mobile

The four frames reflow correctly, but they are the desktop page stacked.

- **M1:** the hero idea must work by tap. The photograph should run edge to edge directly under the name. Two empty project boxes and six stacked steps make the page very long; fixes 4 and 5 solve most of it.
- **M1:** Work with me is only behind Menu or at the very bottom. Put it in the header (see 10).
- **M2:** three lines of topics before the first essay. Use one horizontally scrolling line or a native select.
- **M3:** group by set. Images sit low in their cells with a white band above; correct that.
- **M4:** good. It needs a designed current-page state and focus order.
- **Missing:** article, set page, About, Work with me with its table and form. Do the tier table first: stack it into rows rather than scrolling a five-column table sideways.
- **Missing at every size:** the photo viewer, where gallery visitors will spend their time, plus 404, thanks, topic page and the empty filter state.

## Motion

Yes, a full-screen sheet on every navigation will get tiring. Five pages means over six seconds of watching green, and it hides the prefetching that would make the site feel instant. Paul asked for a transition on every page, so keep one but grade it:

| Navigation | Transition |
|---|---|
| Between sections (nav links) | One pass: a dithered edge wipes the new page directly over the old, 360ms. No solid sheet, no second half |
| List → item, previous / next | Title or photograph carries across, the rest crossfades, 240ms |
| Back / forward | Instant, with scroll position restored |
| Reduced motion | 120ms crossfade at most |

- **Set type** runs on the first page of a session and on Home only. Remove the body fade-up everywhere: it delays reading and reads as generic.
- Do not hide the first page's h1 while waiting for script; it is likely the largest paint.
- "Scroll resets under the sheet" breaks Back. Reset on forward navigation only.
- **Technical risk:** a one-pass wipe needs both pages visible, which means the View Transitions API. GSAP cannot target its pseudo-elements directly, so it would have to drive a CSS custom property used by a mask. Prototype this first; the fallback is an instant swap.
- **Jank risks:** splitting headlines into masked lines at 0.92 leading can clip descenders and must survive resize; the loupe must not decode full-size files on hover; developing many images at once should be avoided.
- **Accessibility:** move focus and announce the new page after each swap; never block clicks during a transition; the loupe ignores pointer events so clicking still opens the viewer.

## Rule violations and brandbook contradictions

- **Kickers still present:** "Tier 1 · 1 day" above the h1 (frame 4); the date above the set title (frame 10); "Tier N" above each name (frames 2, 3).
- **Counter:** the "8" / "3" density readout (frames 9, M3). Keep the buttons, hide the number visually.
- **Microcopy:** "End of timeline — go build something cool." (frame 12). It is existing copy, but it is what Paul said he does not want. Ask to cut it.
- **Boxes, despite "no boxes":** enquiry form, article callout, density buttons.
- **"Three things carry the idea, and nothing else"** is followed by a loupe, lily bed, marker swipe, perforations, crop marks, folios and newsprint. Keep develop, loupe, marker swipe, folio and lilies. Drop the rest.
- **Crop marks** in the corners of a 5,000px page crop nothing. Use them once, around the Home photograph, or drop them.
- **Folio order** (02 Work with me, 03 Projects) does not match the nav (Projects first, Work with me last). Renumber to the nav.
- **Logo:** section 4 describes a band binding the letters; the final logo has none. At its smallest size on the sheet the letters blur together. Update the text and check a favicon cut.
- **Footer lilies:** a full bed on every page will wear out like the sheet. Large on Home, a small sprig elsewhere.

## Consider

- Let the visitor leave lilies in the Home footer. It is close to the reference's own idea, so only if it feels like Paul's.
- Change the Home photograph occasionally by editing content, not at random per visit.
- Make the Oddhalls page the most zine-like project page: it is a zine-making tool, and its Design screenshot deserves the largest slot.

## Brief for the hi-fi Home mockup

1. No tilt, borders, scatter, tape or drag. Every image is square to the grid.
2. Hero: PAUL FERNANDEZ very large at top left, `heroWho` beneath, one big photograph on cols 5–12 bleeding right.
3. The photograph is `daniel-03`, dithered, with one patch already developed into colour. Show three states: arrival, half-worked, fully developed.
4. A mono caption links the photograph to its set. No instruction text.
5. Monogram only in the Home header. Work with me is a green underlined text link, with no fill. If Paul prefers the button, show it as a variant.
6. Thoughts: three large titles; real covers for "Morty Without the Crystal" and "If AI Takes All the Jobs"; the first title runs wide without one.
7. Projects: Oddhalls with its real screenshot, then Anakloud and Eyelicium as text ledger rows. No placeholders.
8. Now: three small lines.
9. One ending: `heroStatement` with the portrait beside it, three modes, one program link, email, and the page's single solid green button.
10. One ink rule per section, clearly different section scales, lots of white. No perforations, tint or newsprint.
11. Large lily bed in the footer in ink and fatigue; folio 01.
12. Draw 375px alongside: photograph edge to edge, tap to develop, Work with me visible in the header.

## Needs Paul's answer

- Dropping the six program steps from Home.
- Header Work with me as a text link instead of a button.
- Fewer repeated "Enquire" links on Work with me.
- Cutting the "End of timeline" line.
- The removals the wireframes already flag: reading time and essay label on articles, photo count and tags on sets.
- Screenshots for Eyelicium, PHVote and Anakloud.
