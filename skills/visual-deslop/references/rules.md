# Rules

Each rule is the tell, the fix, and when to leave it. The first group holds the most general ones, so start there. "Count" names the line that `measure.mjs` prints for the rule.

## The defaults that give a page away

| The tell | The fix | Leave it when |
|---|---|---|
| Too many boxes: a border around every group, or a box inside a box. Count: boxes, boxes inside boxes | Group with space and a heading. Keep one level of box, for the few passive things that must stand apart | Table rules. Anything the reader clicks or chooses between, which should look like a button. A diagram of cards and arrows, which keeps both |
| The typefaces and icons that generators start with: Inter, Bricolage Grotesque, Space Grotesk, JetBrains Mono, and Lucide icons. Count: typefaces | One family that suits the subject, with weights for contrast. A second family needs a job | The user or the house theme chose it, or the tool should look native to its platform |
| A new type size for each element. Count: font sizes | Three or four sizes in one view, about six on a long page with tables and code. Use weight and gray for the rest. No two sizes within 2 px of each other | Text inside drawings, math, and form fields on phones (16 px or more, or iOS zooms in) |
| Color for variety: each tag, icon, or card in its own hue. Count: hues | Gray by default. One accent for links in running text and for the current item. Any other color has one fixed meaning | The color is the data, or a key that the reader is taught |
| A colored stripe down the left side of a card or a note. Count: left stripes | Remove it. Use space, or a quiet fill | The stripe's color is a key, as in a calendar, or it marks a quotation |
| Gradients, glows, colored shadows, gradient text. Count: gradients, gradient text, shadows | One flat color. A shadow only on something that floats above the page | The gradient is a data scale, or a fade that shows there is more to scroll |
| A small label above a heading (a kicker), in capitals, wide spacing, or an accent color. Count: possible kickers | Delete it. If its content is needed, put it in the heading or the navigation | None. Above a slide title it is always wrong |
| Capitals with wide letter spacing on labels and table headers. Count: uppercase or tracked text | Sentence case, normal spacing, and weight or gray for rank. A label that structures a card is bold, not gray | An acronym |
| Monospace used for a technical flavor: dates, tags, captions, small labels. Count: mono outside code | The body typeface. For columns of figures use `font-variant-numeric: tabular-nums` | Code, commands, file names, model ids, addresses that the reader copies |
| Pills: a rounded tag on every row or beside every title. Count: pills | Plain text, or a column. Mark the exception and leave the normal case unmarked | The reader scans that status, or the pill is something to click, such as a section link |
| Facts on one line with dots, bars, or slashes between them. Count: separator characters | A column or a line for each fact, or a sentence. Commas also work | Breadcrumbs, dates, fractions |
| Numbers on things that have no order, often padded: 01, 02, 03. Count: zero-padded numbers | Drop the numbers | Steps in sequence, or section numbers that the reader navigates by |
| Uneven gaps. Count: vertical gaps, gaps of 0 to 2px | A short scale, such as 4, 8, 16, 32. The same relation gets the same gap: small inside a pair, medium between items, large between groups | Optical correction beside a figure, stated in a comment |
| Corners that do not match: several radii, or a picture rounder than its card. Count: corner radii | One radius for boxes. Inside a rounded box, inner radius = outer radius minus the gap, or the small radius if that is below zero | Circles, and a full pill on a real button |
| A beige page, a serif for headings, and a terracotta accent, whatever the subject | Take the colors and the type from the subject | It is the brand's own look |

## Hierarchy

| The tell | The fix | Leave it when |
|---|---|---|
| Everything has the same weight, so the eye has nowhere to start | One anchor per view, made from real content | A reference list, a settings page, a form |
| Three equal cards in a row, often an icon, a heading, and one line each. Count: rows of 3+ equal boxes | A sentence, a short list, or a table. If one item matters more, make it larger | The items are parallel things that a reader compares or chooses between |
| A row of icons that repeat the words beside them | Delete the icons | The icon is the control. For any logo or brand mark, ask first |
| Emoji or sparkle marks as icons, and pulsing dots on things that are not live | Words, or one icon set in one size and stroke | A person typed the emoji, or the state updates in real time |
| Several filled buttons in one view | One filled button for the main action, and quiet ones for the rest | None |
| Counts, stats, dates, and filters that nobody asked for | Delete them, until the main content comes first | The reader acts on them |
| A line under each heading that says the heading again | Delete it | It answers a question that readers have |
| Invented figures shown as fact | Real data, or nothing | An illustration that is clearly an example |
| Stand-in art where a photo or a figure belongs, or a dot grid behind a page | The real picture, or a plain ground | The drawing explains something |

## Alignment

| The tell | The fix | Leave it when |
|---|---|---|
| Left edges a few pixels apart in one column. Count: edges 1 to 8px apart | One left edge and one right edge per column, with zero difference. Paragraphs end where the tables around them end | Nested list items, centered items |
| Content width, title position, or row height that changes between sibling pages | One container and one set of styles for all of them | A full-width figure |
| Number columns set to the left | Set them to the right, with the same number of decimals | The number is a name, such as an ID |
| Text squeezed into a strip beside a wide control or image | Give the text the width, and move the other thing below | None |
| Table columns spread to fill the page, so that a value sits far from its label | Size each column to its content, and give the spare width to one column | None |

Usual causes of a gap that is wrong: an empty wrapper that still takes a flex or grid gap, two nested paddings that add up, and a `min-height` kept for something hidden.

## Interfaces only

These apply to a tool or an app that people click through.

1. Nothing moves when an image, a message, or a hover state arrives. Reserve the space.
2. Sections do not fade or slide in on scroll.
3. The whole row or card opens the item, and it shows that it can be clicked.
4. A control sits on the thing it changes.
5. A dialog does not open a second dialog.
6. Loading shows one placeholder in the shape of the result. "Nothing here" waits until loading ends.
7. Tabs and filters live in the address, so that a view can be shared. Private text never does.

## Sources

The rules draw on two skills, both under the MIT licence. Most of the wording here is new, and some short phrases are kept. Una Kravets, unslop-ui (github.com/una/unslop-ui, copyright 2026 Una Kravets), lists 50 rules from gokhan's five-part video series "How to unslop your UI" (x.com/gkurttech, December 2026). Grant Evans, deslop-ui (github.com/gwevans/skills, copyright 2026 Grant Evans), is the source for monospace, table column widths, and nested borders. Icon rows and three equal cards are our additions. The numeric limits (sizes in a view, 2 px between sizes, the 4 to 32 scale) are rules of thumb, partly from those skills and partly our judgment.

Licence for the kept phrases:

```text
MIT License

Copyright (c) 2026 Una Kravets
Copyright (c) 2026 Grant Evans

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
