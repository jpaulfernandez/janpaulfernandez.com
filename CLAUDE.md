# CLAUDE.md — how to work on janpaulfernandez.com

Personal site for Jan Paul Fernandez: Astro 5 + Tailwind 4 + Keystatic (git-based CMS), fully static, deployed on Vercel. The v3 rebuild (phases 31–36) is built, and the v4 redesign "Proof" (phase 37, December 2026) replaced its look on local branch `v4-redesign`. **spec.md** is the short current spec (purpose, stack, content model, constraints); **docs/v4/brandbook.md** is the design source of truth (colour, type, image treatment, motion) and **docs/v4/decisions.md** lists the calls made for Paul; **rebuild-plan.md** records what was decided for v3 and why, and still wins on content, IA and the offer; **plan.md** is the tracker and the Blocked-on-Paul list; `docs/rebuild/phase-NN-*.md` hold task detail and `docs/rebuild/notes/` record what was actually built. The v1 spec is in git history (tag `v2-final`).

These rules apply to any coding agent (Claude, Gemini, GPT) and to humans.

## Workflow — plan.md is the tracker

1. **Always start at plan.md.** Work the first unchecked task, in order. Don't skip ahead or parallelize phases.
2. Read the task's phase file in `docs/rebuild/phase-NN-*.md` completely before writing code (finished v1/v2 task files are in `docs/archive/`, not `tasks/`). It has context, steps, and a **Definition of Done**.
3. A task is complete ONLY when every DoD checkbox passes. Then mark it in plan.md: `[x] (YYYY-MM-DD)`. Never check a box with failing builds/tests or partial work.
4. If a task is blocked (missing info from Paul, upstream bug), don't improvise around it silently: log it under "Blocked-on-Paul items" in plan.md, use an obvious placeholder, and say so.
5. If you discover necessary work no task covers, don't just do it — add it to plan.md (new checkbox + task file if non-trivial) so the tracker stays truthful.
6. **Branches and deploys.** The v3 rebuild was worked directly on local `main` at Paul's choice, not branch-per-phase. Nothing is pushed until he says so: pushing or merging to `main` deploys production on Vercel, and that is Paul's call.

## YAGNI — the decision ladder

Before adding ANY dependency, abstraction, component, or config, ask in order:

1. Does this need to exist at all?
2. Is it already in the codebase?
3. Does the stdlib / language do it?
4. Does the platform do it natively? (Astro built-ins, native HTML — `<details>` before a JS accordion, CSS before JS, static HTML before an island)
5. Does an already-installed dependency do it?
6. Is it one line of code?

Only after all six: add the minimum that works. Concrete house examples: robots.txt is a static file, not an integration; filters are ~30 lines of vanilla JS, not a React island; the lily bed in the footer is a static PNG, not a canvas.

## Working principles

- **Think before coding.** State your understanding of the task and intended approach first. If the task file and reality disagree, or you're unsure — **say so and ask; never assume, never hide confusion.** A wrong guess buried in a diff costs more than a question.
- **Simplicity first.** The boring, obvious solution wins. No speculative abstraction; extract a component on the second use, not the first.
- **Surgical changes.** Touch only files the task requires. No drive-by refactors, renames, or formatting sweeps. Diffs should read as exactly one intention.
- **Goal-driven / TDD where it pays.** Pure logic (`src/lib/`: schema builders, thoughts helpers) gets vitest tests written FIRST. UI work is verified against the DoD checklist instead — run the checks, don't eyeball.
- **Don't trust memory over docs.** Astro 5 / Tailwind 4 / Keystatic APIs move fast; when wiring integrations, verify against current official docs rather than recalled API shapes.

## Hard constraints (from spec — violating these is a bug)

- Fully static output. React exists ONLY for the Keystatic admin and must never ship to the public site.
- **Client JS: one shared script, ≤ 45 KB gzip on any page, no UI framework.** The public site ships `src/scripts/proof.ts` (GSAP core, the page wipe, set type) with `src/scripts/develop.ts` (dither and develop), Astro's `<ClientRouter />`, the Thoughts and Projects index filters (a `<script>` in each page) and the Gallery script (`src/scripts/gallery.ts`: density, viewer, loupe). The inline `.js` class script in `<head>` and the GA4 tag are the only other scripts. GSAP is the one animation library, core only: no ScrollTrigger, no Draggable, no plugins. Anything new still climbs the YAGNI ladder: CSS before JS, static HTML before an island.
- **Navigation is client-side, so page code must survive a swap.** Anything page-level is set up on `astro:page-load` (or `astro:after-swap` when it must not wait for images) and released on `astro:before-swap`; look elements up inside the handler. Links to non-HTML files (RSS, `llms.txt`, sitemap XML) carry `data-astro-reload`. The header is not persisted; the wipe sheet is.
- **Every page reads complete with scripts blocked.** Any hidden resting state lives only behind the `.js` ancestor class. Without JS, photographs show in colour, filters show everything, the menu works.
- **Motion has four behaviours and no others** (brandbook §8): the page wipe, set type on a page's first view, develop on photographs, and handle (the marker swipe, the button press). Durations 120 / 240 / 360 / 480ms. No parallax, scroll-jacking, pinned sections, looping animation, scroll-triggered entrances or custom cursor (the gallery loupe is the one exception). Under `prefers-reduced-motion` there is no sheet and no set type, nothing animates, and photographs show developed.
- One `h1` per page. Semantic landmarks. WCAG AA contrast.
- **Component CSS in `global.css` must sit inside `@layer components`.** Tailwind emits utilities in `@layer utilities`, and an unlayered rule beats any layered one regardless of specificity — an unlayered `.btn { display: inline-flex }` silently defeats `hidden sm:inline-flex` in the markup. Same trap in Astro `<style>` blocks, which scope selectors with an attribute and so outrank a single utility class: hide with a media query there, not with `lg:hidden`. In Astro `<style>`, `:global()` nested inside `:not()` or `:has()` is emitted literally and silently fails; wrap the whole selector in `:global()`.
- **Palette is two inks on white (v4), ten tokens and no others.** `paper` `#FFFFFF` is the ground (`newsprint` `#F3F1EA` and `fatigue-100` `#EEF0E4` are alternate grounds, at most one block per page). Type is `ink` `#050517` (headings, body, nav) → `ink-600` → `ink-400`. `fatigue` `#5A6638` is the one brand colour: fills, the page wipe, the footer lilies; `fatigue-700` is green at text size (inline links, the header's Work with me link, the focus ring); `fatigue-200` is hairlines and crop marks. `pollen` `#E8B931` is a highlighter only (`::selection`, the marker swipe, the logo's anthers): never text, never a fill larger than a line of type. Tailwind's default colours are reset, so an off-palette class is a dead class.
- **`ink` is the darkest value; no pure black. One solid green fill per page**, and it is the Work with me button in the page close or a form's submit. The header's Work with me is a green underlined link, not a button.
- **The type ramp has three tiers, and subtext is not metadata.** `ink` headings and body → `ink-600` secondary reading copy → `ink-400` metadata **only** (dates, folios, frame numbers), on white only and never under the pollen marker. A sentence someone is meant to read never gets `ink-400`.
- **A hairline is the only surface.** A 1px `ink` rule opens a section; 1px `fatigue-200` separates rows. Radius is 0 everywhere except the gallery loupe. No boxes, shadows, `backdrop-filter`, gradients or glows. Glass cards, pill buttons, floating blurred chrome and ambient glows read as a SaaS landing page; they do not come back.
- **Images sit square to the grid.** No tilt, borders, scatter, tape, drag or drop shadows: Paul rejected the scrapbook look. Photographs about 400px wide and up rest as 1-bit dither drawn in the browser (`class="dev"`, see `develop.ts`) and develop on hover, focus or tap; what is developed stays developed for the session. Never dithered: the gallery index and set grids, the viewer, article body images, screenshots on a project's own page. A project row with no image is a text ledger row, never a placeholder box; a Thoughts row with no cover shows its share card.
- **Florals are the footer lily bed and the `.sprig` lilies on ink rules** (brandbook §6), two inks, still, at most three sprigs a page and never over text. The art comes from `docs/v4/florals/build.mjs`.
- **No kickers, badges, chips, counters or helper text** (brandbook §7). Metadata is a date or a year in mono. Filters are plain text; a filter with nothing in it is not shown. Screen-reader labels stay, visually hidden. No new marketing copy: anything new goes in `docs/v4/decisions.md` for Paul.
- Three families, self-hosted via fontsource: **Bricolage Grotesque** (display, headings, nav, UI, short copy; the variable file with `opsz`, `wdth` and `wght`), **Newsreader** (long reading: article bodies, the About bio, statistics) and **IBM Plex Mono** (dates, folios, frame numbers, photo captions, code).
- Keystatic and Astro content schemas must stay field-identical — check both files in any schema change.
- Person JSON-LD `@id` is `https://janpaulfernandez.com/#person`, defined once, referenced everywhere.
- v2 backlog items (search, graveyard, backlinks…) are out of scope. Don't build them "while you're in there." (Dark mode is not on the list: the site is white, full stop; there is no toggle and no dark theme to maintain.)
- Agents do not type Paul's email address into new files (a privacy hook on his machine can block it, on purpose). Reuse the existing constant or the `PageClose` component.

## Commands

```
npm run dev        # dev server + /keystatic admin
npm run build      # static build to dist/
npx astro check    # type-check .astro files
npm test           # vitest run (pure logic in src/lib/)
```

`npm run preview` does not work with the Vercel adapter. To look at the built site, serve the static output: `npx serve dist/client -l 4321`. Redirects only exist on a Vercel preview.

Definition of done for any code change, beyond the task's own DoD: build passes, check passes, tests pass.

## Standards

Frontend patterns, a11y checklist, and problem-solving approach: see `.claude/skills/fable-frontend-developer/SKILL.md`.
