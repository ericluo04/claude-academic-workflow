---
name: visual-deslop
description: Find and remove the habits that make a visual deliverable look AI-generated (boxes in boxes, default fonts, too many type sizes, decorative color, accent stripes, kickers, pills, false numbering, uneven gaps) on web pages, HTML artifacts, dashboards, slides, figures, posters, and interfaces. TRIGGER on "deslop this", "unslop", "looks AI-generated", "looks generic", "looks templated", "make this look less like AI made it", "/visual-deslop". Overflow, contrast, and legibility on a deck are slide-review. Chart choice and prose are out of scope.
argument-hint: "[page.html|URL|deck.html|image] [--report]"
---

# visual-deslop

This skill takes something that is already made and removes the visual choices that nobody made on purpose. It works in two halves. The first half looks, counts, and reports. The second half edits, after the user says go.

Prose is out of scope. The rules for it belong in the Voice section of your `CLAUDE.md`.

| File | What it holds |
|---|---|
| `references/rules.md` | The rules by theme: the tell, the fix, when to leave it. Read it before step 3. |
| `references/slides.md` | The subset for decks, and what a deck's theme already settles. Read it for any deck. |
| `scripts/measure.mjs` | Prints the counts for a page or a reveal.js deck. Also takes screenshots and saves the text. |

## What the user chose wins

The user's explicit choices and house themes outrank every rule here. If a rule conflicts with one, keep the choice and name the conflict in the report.

A choice binds on the surface where the user made it (this site, this deck theme). On the user's other surfaces it is a reason to ask first, so list it in step 3 with the source. A slide theme choice does not settle a website, and the reverse.

Before step 3, look for choices already on record: the project's notes or `CLAUDE.md`, the git log of the page's repo, and for a deck the `style/house.md` file of the slide skill that made it. When the user settles a new one that may apply again, add it to a list in this section.

If the user has said nothing, keep these. A blunt first pass tends to remove them:

1. Section numbers that help a reader find their place, as in a numbered side menu.
2. An illustrative drawn figure, and an illustrative number inside it.
3. One type of tinted box, in a restrained color.
4. Things the reader chooses between or clicks (the options in a picker, the section links on a card) look like buttons, as boxes and chips. Colored link text is wrong there. The title of a clickable option stays in the normal text color.
5. A diagram made of cards with arrows between them keeps its cards and its arrows, because the box is what the arrow points to.
6. A small label that structures a card, such as "Approach" or "Evaluation", stays bold and is not muted.
7. Paragraphs that share the right edge of the tables around them. The cost is a longer line than some guides advise, so offer the shorter reading width as a choice.
8. A brand mark or a logo. Ask before you remove any.

## The other failure

The rules are for defaults that nobody examined. A page with everything removed is an unstyled page, which is a second kind of generic. So each page, slide, or panel keeps one strong anchor made from its real content (a figure, a number, a photo, a large title), and the order of importance is clear at arm's length. If a deletion leaves a view with no anchor, build one.

## Procedure

```bash
M=~/.claude/skills/visual-deslop/scripts/measure.mjs
SLIDES=~/.claude/assets/slide-tooling   # decks only; SETUP.md installs it here
RUN=~/.claude/state/visual-deslop/<name of the piece>-$(date +%Y%m%d)
mkdir -p $RUN
```

Shell variables do not last between tool calls, so set them again in each call.

1. Look first, before you read any code.
   - Page: `node $M page.html --shots=$RUN/before` writes light, dark, and phone images. Light and dark are 1280 px wide, or `--width=N`. Phone is 390 px. It also prints which image each section starts in. Read the first few of each, then one from each different kind of section. The script switches the system color preference. If it warns that light and dark are identical, search the page's code for `localStorage` and `data-theme`. Then add `--theme-key=NAME` (the storage key) or `--theme-attr=NAME` (an attribute on `<html>`). If the values are not `light` and `dark`, write them as `--theme-key=NAME=day,night`. For the counts of a dark page, add `--dark`.
   - Deck: `node ~/.claude/skills/slide-review/scripts/capture.mjs deck.html $RUN/before --no-probe` writes `$RUN/before/shots/slide-NN.png`. Read every slide.
   - Figure or poster: open the image at the size it will be seen. Turn a PDF into images first, for example with `pdftoppm -png -r 110 file.pdf $RUN/before`.
   - Write down what the eye goes to first in each view, and whether that is the right thing.
2. Measure. `node $M page.html | tee $RUN/before.txt` lists the type sizes, typefaces, corner radii, boxes, left edges, gaps, and the marks in the rules. Save the text too: `node $M page.html --text=$RUN/text-before.txt`. Run it again with `--width=390`, because phone styles can add sizes and labels. Skip this step for an image. Read the counts this way:
   - A count is a place to look. Confirm it in the screenshots before you call it a fault. The print shows three examples per line, and `--json` lists them all.
   - The counts include what sits inside closed `<details>` blocks, which the screenshots show closed. Code samples there inflate the hues and the mono typeface.
   - "Boxes to click" are buttons, links, and form fields that look like boxes. They are not faults, and the two counts of nested and equal boxes leave them out.
   - "Gaps of 0 to 2px" lists blocks that touch. Two paragraphs, or a control and the block below it, need a gap. A heading over its own text may be fine.
   - "Edges 1 to 8px apart" is a fault only when the two things stack in the same column.
   - A size or a radius used once or twice is the first one to merge into its neighbor.
3. Report, then wait. Read `references/rules.md`. Say in three to five plain sentences what the piece looks like now and which direction it should go. Then list the changes, largest first, each with where it is and what replaces it. List separately each change that conflicts with something the user chose, and recommend keep or change. Name the counts that you set aside, with the reason. Do not edit until the user says go. With `--report`, or as a subagent with no go-ahead in the brief, stop here and return the list.
4. Apply, in this order: delete, then merge (sizes, radii, colors, gaps), then align. Aligning first wastes work on things that are about to go. Change the shared style or variable, so that sibling pages move together.
5. Go through once more and only delete. Ask of each remaining line, box, icon, label, and color whether a reader would miss it.
6. Prove the text. Run `--text=$RUN/text-after.txt` and `diff $RUN/text-before.txt $RUN/text-after.txt`. On a style-only job the diff is empty. If the agreed list removes words (a kicker, a separator dot, a typed number), every line of the diff must be on that list. Numbers and labels written in CSS do not show in this file, so check those in the screenshots.
7. Take the screenshots again into `$RUN/after`, and run the counts again. Compare the same views side by side, in light, dark, and phone size. On a deck, render again first, and then also run the fit gate that slide-review uses: `node $SLIDES/deck-check.mjs fit deck.html`.
8. Report four things: what was fixed (the place, before, after, with the counts), what was left alone and why, what was not checked, and the two folders of screenshots.

Never remove information or a function to make a view look cleaner. If a fix needs that, propose it in step 3. Text that leaves the screen but names a control stays as its accessible name.
