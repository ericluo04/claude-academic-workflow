# Mirror notes

This repository is a genericized subset of a working `~/.claude` tree. Each file here is derived
from a private original by a fixed set of rules, and a few things are deliberately different
rather than merely renamed. Both are written down so a later sync applies them instead of
re-deriving them, and so a reader can tell an adaptation from an oversight.

## Genericization rules

1. Absolute home paths become `~`. The one exception is a sample log or JSON payload where a
   literal path is the point, which uses `/Users/you/...`.
2. The author's name, email, and site become `Your Name`, `you@example.edu`, and
   `https://your-site.example`. A `mailto=` in an API call keeps the placeholder plus the line
   telling the reader to substitute a real address. An author name inside a `.bib` entry is a real
   citation and stays.
3. Institution names go neutral: an HPC cluster rather than a named grid, `/home/<user>/` rather
   than a netid, `Dropbox-YourUniversity` rather than a named account, a generic mark and site
   theme rather than a specific school's.
4. Flat assertions about the author's machine become guidance a reader can adapt, in the form
   "this setup assumes X; adjust to your machine".
5. Memory links in double brackets are removed. Where the sentence needed the fact the memory
   carried, the fact is stated inline.
6. Nothing points into the private configuration. A skill that referenced a rule living only in
   the private `CLAUDE.md` carries that rule inline instead.
7. Per-call subagent model routing is stripped, since the routing convention it belongs to is not
   published here.
8. Skills route only to skills this repository ships. A passage that handed work to a private
   skill is rewritten to say what to do instead of naming a skill the reader does not have.
9. No skill directory is added that is not already here, unless the author says so. Files inside
   an existing skill may be added. The author approved `visual-deslop` on 2026-12-30.
10. A named model version becomes "a model". The private files pin rules to the model the author
   runs, and a reader on a different model needs the rule without the attribution. Since
   2026-11-17 the private plagiarism rule names no model either, so no public file carries an
   instance.

## Deliberate divergences

The `.vmid` class in `research-talk`. The private theme defines a class that centres a div's
content under a title pinned to the top, and the private skill documents it. Neither shipped
format has such a class, so the public skills cover vertical alignment with reveal's own
`{.center}` and never mention `.vmid`. Keep it out until a shipped theme gains an equivalent.

Two formats of the public repo's own. Since 2026-11-16 the public repo ships its own two
themes, Editorial (`editorial-revealjs`) for talks and Dark lab (`darklab-revealjs`) for
lectures, designed to differ from the private style. The private rewrite's general rules are
ported (staging, hand-planned clicks, equation builds, fixed-return Back, reference pagination);
its structure and look are not. The earlier single `starter-revealjs` format, its
`starter-theme.scss`, and its two fonts were removed. SETUP.md installs the tooling to
`~/.claude/assets/slide-tooling/`, and the skills name it by one placeholder, `$SLIDES` (the name the slide-tooling README uses),
instead of a private directory name. The accent fragment class is
`.highlight-accent`. Every copy of `stage-slide.lua` (the root one and one per format) is kept
identical.

Stub house styles. `research-talk/style/house.md`, `teaching-lecture/style/house.md`, and
`slide-review/style/house.md` are stubs for the reader's own author line, contact block, palette
rationale, and density calibration. The private originals hold the author's real values and are
not published. A sync never overwrites a stub.

A neutral course site. `course-site` uses `assets/site.scss` and `assets/logo.svg` where the
private skill names a specific school's site theme and shield.

The prose-tell list in `review-paper`. The private skill points at the Voice section of the
private `CLAUDE.md`; the public copy inlines the list of constructions to flag.

The user's choices in `visual-deslop`. The private skill lists the author's own recorded design
choices, each tied to the site where it was made. The public copy turns them into defaults to
keep when the user has said nothing, and asks the reader to record their own. Its `slides.md`
describes what the Editorial and Dark lab themes draw and takes its size limit from the two
example decks. It reads a PDF with `pdftoppm` and names no writing hook. `measure.mjs` is
identical on both sides.

Skills not published. The private tree also holds skills that are not published here, email
drafting among them.

Sections of `CLAUDE.md` not published. The private file carries a section on mirroring the
configuration to its own repositories and a section on a specific computing grid. Neither belongs
in a file offered as an example, so neither is published.

The 2026-11-16 Editorial and Dark lab themes. The public `research-talk` skill now runs on
its own format, `editorial-revealjs` in `slide-tooling/_extensions/editorial/`,
and no longer on the starter format. It ports the private skill's general rules
(hand-planned clicks, the step equation with `\class{hid}`, the derivation
chain, swap in place, gray-out, shrink classes for overflow, fixed-return Back,
the case for presenting someone else's paper) and leaves out the private
deck's own structure: no navigation bar, no numbered section cards, no title
band, no Thank you slide. Every worked example comes from the repricing example
talk. The public `teaching-lecture` skill moved the same day onto `darklab-revealjs` in
`slide-tooling/_extensions/darklab/`, kept its teaching content, and gained backups nested under
the slide they support. The paragraph below describes the state before these changes.

The 2026-11-10 research-talk rewrite. The private skill was rewritten around a Beamer-match
reveal.js format: hand-planned clicks, a nav bar with dots, and classes such as `.swap`,
`.li-dim`, `.eq-layer`, `.btn-corner`, and `.shrink-NN`, plus a step-video player and scripts
that build a portable zip and a PDF. None of that format ships here, and `starter-theme.scss`
defines none of those classes, so the public skill keeps its starter-based text. What did come
across is the filter: `stage-slide.lua` now honours `auto-stage: false` (only `{.stage}` slides
are staged) and `back-returns: fixed` (Back returns to the main-talk slide that leads into the
appendix section), and `references/staging.md` documents both keys. The gate scripts size their
window to the deck's own canvas. Port the narrative and delivery rules once the shipped theme
gains the classes they rely on.
