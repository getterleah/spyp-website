# S Pinter Youth Project website

New website for S Pinter Youth Project (SPYP), a children's charity in north London
(Hackney, Haringey and Barnet). Designed by Leah Getter (Spiral Design).

Goals: stronger credibility with funders, more donations, a more up-to-date look.

## What is here

The finished homepage design, exported from a Claude design canvas as a plain
website that runs in any browser (open `index.html`).

```
index.html        the homepage (the only page: Leah wants the homepage only)
css/styles.css    menu bar, logo, hover effects, animation styles (the "sp-" classes
                  are left over from removed inner pages and are unused)
js/main.js        all interactions and motion
images/           logo pieces, photos, background doodle patterns
```

To preview: run `serve.ps1` (in the folder above this one) and open
http://localhost:8765/. It is also set up in `.claude/launch.json` as "spyp-site".

The menu and footer links jump to sections of the homepage: #about, #activities,
#impact, #funders (Get involved), #contact and #donate. Do not add other pages
unless Leah asks.

`js/main.js` starts with a small `DCLogic` helper that stands in for the design
canvas. Elements in `index.html` marked with `data-class`, `data-text`, `data-if`,
`data-on-click`, `data-attr-*` and `data-style-*` are updated from `renderVals()`.
It is fine to refactor this into whatever structure suits the full site, as long as
every behaviour below keeps working.

## Keep every motion

All of these must keep working, and each must switch off for visitors who have
"reduce motion" turned on (`prefers-reduced-motion: reduce`):

1. **Kids leave the logo and walk round the page** (`kidsTrip()` in main.js).
   About 1 second after the page opens, the girl and boy from the logo
   (`images/logo-girl.png`, `images/logo-boy.png`, placed over `images/logo-body.png`)
   jump out. The boy somersaults on the way out. When they land they swap to walking
   line drawings (the inline SVGs with class `dd-walker`), whose legs and arms swing.
   They walk along the bottom of the screen, jump up the right side, turn and walk back
   across the middle, then swap back to the logo pictures and jump home. About 9 seconds.
   Clicking the logo sends them out again. They walk out by themselves only on the
   first page of a visit (remembered in `sessionStorage`), not on every page.
2. **Logo sparkles** (`burst()` and the `.dd-sparks` CSS): stars and dots burst out of
   the logo on hover, keyboard focus and click.
3. **Hand-drawn lines draw themselves on scroll** (`setupDraw()`): underlines, the circle
   round 1,850, pencil frames, card frames, sparkles, arrows, ticks and stick figures draw
   in the first time they scroll into view. Small pieces take about 1.6s, big frames 2.6s.
   The filled wavy section edges do not draw.
4. **Background doodles drift** (`onScroll()` sets `--dd-bgy`): the doodle pattern moves
   down at 40% of the scroll speed.
5. **Menu bar**: the contact strip hides and the big logo shrinks when you scroll past
   60px (`is-top` / `is-scrolled` on the header). Nav links grow slightly on hover, with
   a wavy lime underline.
6. **Donate button**: a tilted sticker shape that straightens on hover, and shows the
   handwritten note "Partner with us to change children's lives" with a squiggle arrow.
7. **Donation picker**: one-off / monthly toggle and £10 / £50 / £250 cards update the
   "Give £…" button.

## Look and feel

- Fonts (Google Fonts): Bricolage Grotesque for headings, Figtree for body text,
  Caveat for handwritten notes. Keep Bricolage Grotesque for headings.
- Colours: plum #6F1746, deep plum #4A0D2E / #2B0A1C, lime #93CC2E, aqua #7BD0DA,
  light aqua #DDF2F4, pink #E58AAB, cream background.
- Style: hand-drawn touches (squiggle underlines, pencil frames, sparkles, doodle
  pattern), rounded shapes, friendly but credible.

## Still to do

- Fill in any text in square brackets, funder logos and the funder quote.
- Connect the Donate and "Give £…" buttons to the charity's real donation provider
  (they jump to the #donate section for now).
- The footer's Safeguarding, Privacy and Annual accounts links are placeholders
  (they jump to #contact) until real documents exist.
- Leah is designing the phone version herself; follow her designs when she supplies them.

## Images and children's privacy

- `images/crocheting-emma.jpg` is an AI-generated picture, not a real photo of the club.
  Keep the "Image for illustration" caption under it, or replace it with a real photo
  taken with parental consent.
- "Emma" is a changed name. Never put a real child's photo next to her story.
- The canoe photo shows two identifiable children: confirm the charity has parental
  consent before the site goes live.
- Give every image meaningful alt text; decorative images use `alt=""`.
