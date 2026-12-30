# Slides

The subset of `rules.md` that applies to a deck. Use it when you write slides, and when you review the screenshots of a finished deck.

## The theme is settled

Check what an author put on a slide. What the theme draws is out of scope: its typefaces, title rule, progress line or breadcrumb, section slides, numbered step circles, jump buttons, teaching boxes with their labels, term colors, and closing slide. The user's choices are recorded in `style/house.md` of `research-talk`, `teaching-lecture`, and `slide-review`. If a theme itself breaks a rule, put it to the user as a question. Never change a theme file from this skill.

## Check each slide for these

1. A small label above the title. There is none on any deck.
2. A box inside a box, or a box around content that already stands alone. A figure needs no frame.
3. A colored stripe down the side of a hand-made note.
4. Gradient text, a glow, or a shadow under a card.
5. A row of icons that repeat the words beside them.
6. Three equal cards. Use the picture, a table, or three plain phrases.
7. Numbers on items that have no order.
8. A type size set by hand that sits close to one already on the slide. Look at any slide above five sizes. In the two example decks of this repository a slide has at most six. The `.shrink-NN` classes change the size of a whole slide on purpose, so compare sizes within a slide and never across the deck.
9. Facts joined by dots or bars in a subtitle, a caption, or a footer. The author block, the contact line, and a citation keep their own format.
10. Color that has no fixed meaning. A color keeps one meaning in the text, the math, and the figures of the whole deck.
11. A section with no visual anchor. Each section has at least one slide where a figure, an image, an equation, or one number is the largest thing.

Never add content to fix a finding from this list. How much a slide should carry differs between a talk and a lecture, and each skill's `style/house.md` sets it.

## Counts

```bash
node ~/.claude/skills/visual-deslop/scripts/measure.mjs deck.html
```

An example such as `s14 div.card` names the slide by its position in the deck. The last lines list the slides with the most type sizes. The script skips math, the slide number, and hidden slides. It counts what the theme draws too, so set those hits aside.
