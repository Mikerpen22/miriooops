# FORopus.md — MiriLog, after the subtraction and motion passes

`FORcodex.md` explains how the Hugo site is put together, and `FORfable.md`
explains the glass material system added after it. This redesign (December
2026) replaced most of what `FORfable.md` describes, so where the two disagree
about styling, trust this file.

The brief was "redesign the site using my taste". That taste is written down
in two skills (`michael-design-taste`, `kare-design-workflow`) and boils down
to: a monochrome canvas, system type, one accent, hierarchy carried by size
and spacing, and nothing on screen that the reader does not need. Think of it
as moving out of a furnished flat: the job was mostly deciding what not to
bring.

## Technical architecture

Nothing moved at the Hugo level. Markdown lives in `content/`, the theme lives
in `themes/mirilog/`, and Netlify runs `hugo --gc --minify`. The browser still
downloads one fingerprinted stylesheet. `partials/head.html` concatenates six
small files in a fixed order:

```
tokens -> base -> chrome -> feed -> prose -> motion
```

Tokens come first because everything else reads them. Motion comes last so it
can switch things off under `prefers-reduced-motion`.

There are no web fonts any more. The page asks for the operating system's own
sans (San Francisco on Apple, Segoe UI on Windows, Roboto on Android) and its
own monospace. That removed three Google Fonts requests and the flash of
swapped text that came with them.

## Codebase structure

```
themes/mirilog/assets/css/
  tokens.css   the whole palette, type scale, spacing, easing curves, sampled spring
  base.css     reset, body type, links, focus ring, page title, print
  chrome.css   sticky header (scroll-edge blur), nav, icon buttons, footer
  feed.css     home intro, post list, tag list, pagination, 404
  prose.css    post header and everything Markdown can produce, plus the TOC
  motion.css   page transitions, reading progress, reduced-motion overrides

themes/mirilog/layouts/
  partials/post-list.html   one list used by home, /posts/ and /tags/{name}/
  partials/image-size.html  width and height of a file in static/, read at build time
  _default/_markup/render-image.html   Markdown images, with those dimensions

fixtures/worst-case/        hostile content for testing; production never builds it
```

`post-list.html` is new. Before, the home page and the list page each had
their own copy of the card markup, and they had drifted apart (only one showed
excerpts). Now there is one list. It shows the title, a two-line excerpt, then
the date and reading time.

## Technologies used

**`light-dark()` and `color-scheme`.** This is the change most worth knowing
about. The old token file defined every dark colour twice: once inside
`@media (prefers-color-scheme: dark)` for people without JavaScript, and once
under `[data-theme="dark"]` for the toggle. Now each token is one line that
holds both values:

```css
--text-2: light-dark(#6b6b6b, #9b9b9b);
```

`color-scheme` on `:root` chooses which value applies. It follows the OS by
default, and the toggle pins it by setting `data-theme`. As a bonus,
scrollbars and form controls match the theme for free. The one copy left is a
small `@supports not (color: light-dark(...))` block for browsers older than
Safari 17.5 and Chrome 123. It repeats the six values keyed on `data-theme`,
so a colour change means editing both places. `head.html` also repeats the two
`--bg` values, for the browser's own chrome.

**`backdrop-filter` with a `mask-image` fade.** The header is the iOS 26
"scroll edge" idea. Content blurs as it slides under the bar, and the blur
fades out over 16px, so the bar needs no border or shadow. At the top of a
page nothing sits behind it, so it reads as plain background without any
JavaScript or scroll listener.

**Class-based Chroma highlighting.** `noClasses = false` makes Hugo emit
classes instead of inline Dracula colours, so ten lines of CSS in `prose.css`
style code in both themes. Comments use the secondary grey and keywords are
semibold. Code never borrows the orange.

## Technical decisions

**Six colour tokens, two text greys.** The old palette had five text shades,
two borders, three accent tints and a set of glass rims. The new one has
`--bg`, `--text`, `--text-2`, `--fill`, `--line` and `--accent`. Every grey
was checked for WCAG AA. `--text-2` is 5.3:1 on white and 7.2:1 on the dark
background, and the accent is 5.1:1 and 7.0:1.

**Kept Ubuntu orange, dropped its four tiers.** Michael's general taste default
is system blue, but this site's own brief names Ubuntu orange, and a project
brief beats a general default. It means "link" in writing, and since the
motion pass it also marks your place in a post: the reading-progress line and
the flash on a footnote you jumped to. It is never decoration.

**Removed instead of restyled:** the `~/posts` and `cd ~/posts` labels, the `>`
prompt, the tag pills, the featured card, the grain overlay, the accent bar,
the blinking-cursor hover, the scroll-reveal fade-in, the entrance animations,
the reading-progress bar, the back-to-top button, the 404 ASCII art, the
code-block language label, and the rotating homepage intro. Each one was
weighed with Emil Kowalski's question "how often will someone see this?". The
home page and post pages are seen many times per visit, so motion there costs
attention every time.

**Kept:** the theme toggle, the table of contents on wide screens, the copy
button on code, the page crossfade, footnotes, and every URL.

**Excerpts skip headings.** Hugo's automatic summary glues a leading heading
onto the next paragraph without punctuation ("The harness drawer is a mess
After using…"). `post-list.html` prefers the post's `description`. When there
is none, it strips `<h1>`–`<h6>` from `.Summary` before flattening it to text,
so the excerpt starts at the first real sentence. A CSS line clamp keeps it to
two lines.

**Sans for reading, not serif.** We rendered a New York serif variant
on the Kimi K3 post. Its old-style figures made "K3", "GPT-5.6" and "$0.32"
bounce off the baseline, and this blog is full of numbers. Sans won. (The
system sans later gave way to Geist; see the third pass below.)

## Lessons learned

**`view-transition-name` silently breaks `backdrop-filter` on children.** The
first build of the header showed text sharp through the "glass". The cause:
an element with a `view-transition-name` becomes a *backdrop root*, so a
blurred pseudo-element inside it can only see its parent's own pixels, not
the page. The previous header got away with it because the blur sat on the
header itself. The first fix was to delete the name. The motion pass wanted it back (so the
header holds still while the page changes under it), so the blur moved onto
the header element itself, with the fade zone made from padding and a
negative margin. When a blur
silently does nothing, check the ancestors for `filter`, `opacity < 1`,
`mask`, `mix-blend-mode` or `view-transition-name`.

**TOML tables swallow everything below them.** In `config.toml`, `[pagination]`
sits above `rssLimit`, `canonifyURLs`, `enableEmoji`, `enableRobotsTXT` and
friends. TOML puts every key after a table header inside that table, so Hugo
has been ignoring all of them. `hugo config | grep -i canonify` returned
nothing. The fix moved them above the table and dropped `canonifyURLs`, which
would have rewritten every relative link to the production domain and broken
local and preview builds. Before shipping it, the site was built twice, before
and after, and the outputs diffed: byte for byte the same. The settings now
apply (`hugo config` lists them), and nothing a reader sees changed. The
general lesson: after editing a config, ask the tool what it resolved
(`hugo config`), and diff what it builds, not the file.

**`:first-of-type` counts element types, not classes.** `.icon-button:first-of-type`
matched the theme toggle (the first `<button>`), not the GitHub link (the
fourth `<a>`). Target the element type you mean (`a.icon-button`).

**A stretched link makes the whole row clickable, and Playwright will tell
you.** The post title's `::after` covers the whole list item. Playwright's
`hover()` on the description then times out, because the link "intercepts
pointer events". That timeout is the proof the pattern works. Use
`mouse.move` to coordinates for hover screenshots.

**Screenshot the whole matrix, both before and after.** One script (8 pages,
2 widths, 2 schemes) captured the old site first. That is how we found two
bugs that only showed up in captures. A full-page shot of the mobile home page
was missing its last post, because the scroll-reveal script had left it at
`opacity: 0`. Smooth scrolling also made mid-scroll captures come out half
blank. Rerun the same script after every change, so every comparison holds
the data, viewport and theme constant.

**Subtraction is a design skill.** The stylesheet went from about 1,700 lines
to about 720, and the site does more for the reader: faster first
paint, one accent with one job, no motion that repeats while you scan, and
tag names that are no longer title-cased into "Ai-Infrastructure". Good
engineers count what a feature costs the reader every time they see it, not
only what it costs to build once.

## Second pass: bolder, with motion

The next brief was "be more bold, have more motion". Bold was the easy half.
Titles went to weight 800, list titles and headings to 700, and the home intro
became a large two-tone statement. Motion needed rules first, because the
subtraction pass had just removed a pile of it. The test stayed Emil
Kowalski's: how often will someone see this, and what does it explain?

| Motion | Why it earns its place | How |
| --- | --- | --- |
| Page change | The old page leaves in 120ms and the new one rises in, so a click feels answered. The header holds still. | Cross-document view transitions. The header has its own `view-transition-name`. |
| Nav pill | Shows where you went, spatially. | The pill is a named element, so the browser slides it between links on a spring. |
| Docked title | Once the big title scrolls away, the bar shows it, and a tap returns to the top. | IntersectionObserver on `.post-title` toggles `data-docked`. On phones the text links step aside so the title is readable. |
| Reading progress | Tells you how much is left. Moves only when you scroll. | A scroll-driven animation (`animation-timeline: scroll(root)`). No JavaScript. |
| TOC indicator | A bar slides to the section you are in. | A spring transition on `transform` and `height`. |
| Theme switch | The new theme spreads out from the button you pressed. | `startViewTransition` plus a WAAPI `clip-path` circle on `::view-transition-new(root)`. |
| Copy button | The label blurs out, then "copied" blurs in, never both at once. | Two chained WAAPI animations. |
| First load | The page rises in once, staggered down the list. | Skipped when a view transition already animated the arrival (see below). |

Reduced motion keeps fades and the scroll-linked progress line, and drops all
travel, springs, staggers and the circle reveal.

### Lessons from the motion pass

**Menu entries made with `url` are strangers to Hugo.** `IsMenuCurrent` was
false on every section page, so the nav never knew where you were. Hugo can
only match a menu entry to a page it knows, and a bare `url` is just a
string. Switching the entries to `pageRef` fixed it. One expression,
`or (IsMenuCurrent) (eq $.FirstSection .Page)`, now covers sections, posts and
tag pages.

**Named view-transition elements paint above everything else.** In flight, the
nav pill is lifted out of the page and drawn over the header snapshot, so it
hid the "tags" label for half a second. Blending the pill's group (`darken` in
light mode, `lighten` in dark) lets it tint the background while the label
shows through. Watch a transition frame by frame before trusting it.

**An IntersectionObserver scroll-spy is only right at the edges.** It fires
when a heading crosses a line. Jump with the End key or drag the scrollbar,
and it stays on the old section. Scroll upward, and it lags a whole section.
The faint grey highlight had hidden this. The bold sliding bar made
it obvious. Measuring headings on a throttled scroll event is fewer
surprises for the same cost.

**`animation-fill-mode: both` keeps holding the end state.** An entrance
animation with `both` keeps owning `transform` after it finishes, and
animations beat ordinary rules, so the row's press-scale could stop working.
`backwards` covers the delay and then lets go.

**A scroll timeline can be inactive.** On a post too short to scroll, the
timeline has no range, so the animation applies nothing, and the bar shows at
its resting style. The progress line therefore rests at `scaleX(0)` and spells
out both keyframes.

**`min-width: 0` lets text spill into its neighbour.** The header's left slot
had `min-width: 0` so the docked title could ellipsize. That also let the site
name's box shrink under its own text, so on 360–400px phones "Michael Shih"
ran into "posts". A check for horizontal overflow passed the whole time,
because the overlap stayed inside the bar. The fix: the name never shrinks,
the docked title is `contain: inline-size` (so its length never sizes the
slot), and the bar may wrap. Phones up to 420px get tighter link padding and
smaller icon buttons, which keeps one row down to 359px. Narrower than that
the nav drops to its own row instead of colliding. Measure gaps, not just
overflow.

**This Hugo's dev server renders to `public/`.** Running the production build
(`hugo --gc --minify`) while `hugo server` runs overwrote the server's output,
so the local site suddenly linked the live Netlify stylesheet. Verify the
production build into a scratch directory (`-d`) when a dev server is up.

**`pagereveal` says how you arrived.** Its `event.viewTransition` is set when
the page came in through a view transition. The first-load stagger checks
this so it never plays on top of the page transition.

### Catching up with main

When the branch was ready to ship, `origin/main` turned out to hold two newer
commits that the local `main` had never pulled: a new post, and a round of
fixes to the old design. The redesign was rebased onto it. Every conflict was
a file the redesign rewrote, so the rebase kept the redesign's version, and a
separate commit carried the old design's fixes across into the new theme:
date sorting, a skip link, an `h1` on the home page, `aria-pressed` on the
theme toggle, storage access that survives blocked site data, a scroll region
for wide tables, and a copy button that selects the code when the clipboard
is refused. The back-to-top button, scroll reveal and rotating intro were not
carried over, because the redesign removed them on purpose. One real
disagreement: `main` switched page transitions off under reduced motion,
while this theme keeps a plain fade. The fade stayed.

## Third pass: one typeface, one rhythm

The brief: "better fonts, consistent margin, border radius, font weights".
The audit found five weights (400–800), five radii (4, 5, 6, 10px, plus pill
and circle), and block gaps in posts that ranged from 1.25em to 3em with no
pattern.

**Geist over the system stack.** We rendered the site three ways (system, Inter
+ JetBrains Mono, Geist + Geist Mono) and compared screenshots. On a Mac,
Inter was nearly invisible: it is a close cousin of SF Pro, so it would only
have helped Windows and Android readers. Geist changed the voice on every
device, its mono belongs to the same family, and the pair is the lightest at
52 KB. Both files are the latin subset, self-hosted in
`themes/mirilog/static/fonts/` with the OFL licence beside them, so no
third-party CDN sees your readers. Arrows and anything outside latin fall back
per glyph to the system font that is still in each stack. The sans file is
preloaded; the mono loads only on pages that have code.

**Everything else became a token.** Three weights (`--weight-text`,
`--weight-strong`, `--weight-heading`), two radii (`--radius-sm` 6px for
inline code, the copy button and focus rings; `--radius` 12px for code blocks
and images), and one block gap, `--flow` (1.5em), shared by paragraphs,
lists, quotes, code, tables and images. Headings all take 0.5em below.
Odd pixel values (20px code padding, 10px table cells, 14px and 12px TOC
indents) moved onto the 4/8px spacing scale. The nav link padding stayed at
6px 12px on purpose: it makes the pill exactly as tall as the 36px icon
buttons beside it.

### Lessons from the type pass

**`overflow` stops margins collapsing.** Tables sit inside a `.table-scroll`
wrapper so wide ones scroll on their own. That wrapper has `overflow-x: auto`,
which makes a new block formatting context, so the table's top margin no
longer collapsed with the paragraph's bottom margin: the gap above every table
was the two added together. Only the screenshot showed it. The wrapper now
owns the margin and the table inside has none, the same arrangement the copy
button's `.code-block` already used for `pre`.

**Equal specificity means the later rule wins.** The first fix,
`.table-scroll table { margin: 0 }`, did nothing, because
`.post-content table` has the same specificity and comes later in the file.
Reading the computed margin in the browser (22.5px, not 0) found it in one step.

## Fourth pass: trying to break it

The brief was five craft reviews in a row: feed it bad data, stop the page
jumping, make it feel right on a phone, judge the motion, then polish. The
site had only ever been checked with tidy posts on a fast desktop, which is
like test-driving a car in the showroom. Each review found something the ones
before it had walked past.

**A worst-case fixture.** `fixtures/worst-case/` is a second content folder
full of things a real author could write: a title that is one long Java class
name, an eight-column table, a project with no description, a note with no
front matter. Run it with
`hugo server --renderToMemory --contentDir fixtures/worst-case`. On its first
outing the home page came out 616px wide on a 320px phone.

**A fallback font cut to Geist's measurements.** Geist arrives a moment after
the text does. The stand-in font was a different width, so titles wrapped one
way and then another, and the whole post jumped by a line. `"Geist Fallback"`
in `tokens.css` is Arial, resized to take up the same room. If Geist is ever
replaced, those percentages have to be worked out again.

**Images know their size before they load.** Hugo reads each PNG, JPEG, GIF or
WebP in `static/` at build time and writes `width` and `height` into the page.
Remote images and SVGs get neither, so they can still push text down.

**Smooth scrolling is gone.** This is the change to notice. On a long post a
footnote took 1.4 seconds to scroll into place. The orange flash that says
"you landed here" started at the click, so it had faded out completely before
the reader arrived. Jumps are now instant, and the flash holds for 400ms
before it fades.

| Motion today | What it explains |
| --- | --- |
| Page fade, 150ms | The click worked. Kept under reduced motion, because it moves nothing. |
| Nav pill, 250ms | Which section you went to. |
| Docked title | The big title scrolled away. |
| Contents marker, 200ms | Which section you are reading. It only slides between sections, never on load. |
| Reading progress | How much is left. |
| Landing flash | Where a footnote or heading link put you. |

This replaces the table in the second pass. The spring, the theme reveal, the
first-load rise and the copy button's blur were already gone by then.

### Lessons from trying to break it

**A bigger tap area can steal its neighbour's taps.** Padding made each
footnote number easier to hit. Where three sat side by side, the padding
overlapped, and tapping 1 opened 2. A screenshot could not show it. Asking the
browser which link is under the middle of each label, for every link on every
page, found it at once. After enlarging any target, test the ones next to it.

**`overflow-wrap: anywhere` and `break-word` are not twins.** Both break a long
word. Only `anywhere` also lets the box shrink, which is what keeps a grid
inside a phone screen. The same trait squeezes table columns down to one
letter, so posts use `break-word` and the page around them uses `anywhere`.

**iOS Safari remembers the status bar color.** It samples the sticky header,
but stops looking again while that header has a `backdrop-filter`. The toggle
drops the blur for two frames so that Safari takes another look. It also
ignores `:active` until something on the page listens for touches, which is
why `baseof.html` has an empty `touchstart` listener.

**A second reader finds what the author cannot.** An independent review of the
finished work found that any SVG would have stopped the whole build, and that
the new fade on tables was hiding the keyboard focus ring. Every check up to
then had passed, because each one looked only for problems already imagined.

**Try the obvious fix on a copy first.** A note pasted in without front matter
used to publish with a blank title in the year 1. Making posts drafts by
default sounded right, and would have unpublished four of the five real posts,
because only one says `draft: false`. All five have a date, so `config.toml`
now gives undated posts a publish date in 9999 and Hugo leaves them out.

**"Laggy" can mean late, not choppy.** The nav pill felt laggy, yet every frame
arrived on time. It was starting late: 198ms after the click in Chrome. The
browser fetched the next page only after the click, then asked Netlify whether
the CSS and fonts had changed, and then the easing curve crept through its
first 60ms. Now `head.html` fetches a section when you point at its link,
`netlify.toml` lets browsers keep the CSS and fonts, and the pill uses a curve
that leaves at once. It starts after 33ms in Chrome, and 97ms (was 200ms) in
iOS Safari, which can't fetch ahead yet. Time the wait before tuning the motion.

**Look at the page your numbers came from.** The first Safari timings said the
caching did nothing. A screenshot showed why: the test server had blocked the
stylesheet, so they described a page with no styles and no pill.

**Read the column you did not ask for.** The layout-shift report showed 0.0000
for several phone pages. Chrome had marked those shifts as "after input" and
left them out. The raw list told the real story, including one page, `/tags/`
on a phone, that still re-wraps once.

## Fifth pass: empirical performance, navigation, and reader craft

Pass 4 hardened the site; Pass 5 profiled it on throttled Slow 4G (`1.6 Mbps`,
`150ms` RTT, `4x` CPU) and rebuilt the real bottlenecks empirically against a
strictly counterbalanced (`AB`/`BA`) baseline.

**Build-time responsive WebP pipeline.** Mounting `static/images` into
`assets/images` in `config.toml` lets `partials/responsive-image.html` resize
and encode active content images to fingerprinted WebP at build time (`680w`
and `1360w` for prose, `112w`/`168w` for 56px project icons), while falling
back to the original file whenever WebP is larger (such as flat-color indexed
PNGs like `service-mesh.png`). On the Istio post, full-scrolled image payload
dropped from **1.93 MB to 98.8 KB** (**19.5× smaller**), and cold mobile load
dropped from **9.91 s to 771 ms** (**12.8× faster**). Project icons shrank from
46–62 KB raw PNGs to 2.2–3.6 KB WebP.

**Zero render-blocking CSS + cached `defer` JS.** Instead of forcing a second
serial round-trip for an external stylesheet before first paint, `head.html`
tree-shakes CSS per page kind (feed pages drop `prose.css`, article pages drop
`feed.css`) and inlines it directly into `<style>`. Meanwhile, site and article
scripts moved into `assets/js/` (`site.js`, `article.js` importing `video.js`,
`copy.js`, `footnotes.js`, `lightbox.js`, `toc.js`), compiled by Hugo's
built-in esbuild (`js.Build`), fingerprinted, and loaded as `defer` immutable
assets. Cold mobile FCP/LCP dropped 32–43% across every route (500–596 ms →
308–372 ms) with `0` render-blocking requests, while an 8-page warm reading
session transfers **207 KB vs 783 KB** (**3.8× smaller**).

**Build-time render hooks and zero-reflow scroll.** Goldmark render hooks
(`render-table.html`, `render-codeblock.html`, `render-heading.html`) emit
`.table-scroll` (with unique numbered landmarks), `.code-block`, and heading
anchors statically at build time. The TOC scroll spy (`js/toc.js`) precomputes
all heading and link geometry inside a rAF-throttled `ResizeObserver`, so
scrolling performs zero DOM layout reads. Demo videos (`js/video.js`) load on
demand when poster-backed, play only while intersecting the viewport, and
expose a quiet play/pause toggle (hidden under reduced motion where native
controls appear).

**Reader UX without slop.**
- **Command palette (`⌘K` / `/`):** native `<dialog>` backed by a 1.8 KB Brotli
  build-time `index.json` covering posts, projects, tags, and section headings.
  Opens in 0 ms via keyboard shortcut; retryable fetch; CJK IME-safe.
- **Inline footnote previews (`js/footnotes.js`):** hover or tap any footnote
  superscript to read the note and click citations in place without losing your
  scroll position; clears the sticky header and supports keyboard Tab/Escape.
- **FLIP image zoom lightbox (`js/lightbox.js`):** clicking or pressing Enter on
  any diagram animates smoothly from its on-screen rectangle using the already
  decoded image first, then seamlessly upgrades to high-res WebP after decode.
- **Living Liquid Glass Navigation (`js/nav-island.js`):** A context-aware
  floating glass bar inspired by iOS 26 Liquid Glass and Flighty's Dynamic
  Island, anchored top-center on desktop (`>680px`) and in the bottom thumb
  zone on mobile (`≤680px`):
  - **Elastic drag-scrub lens:** Press and drag horizontally across tabs for
    1:1 refractive lens tracking with a real damped spring solver, velocity
    squash/stretch, Apple `rubberband()` edge resistance, momentum flick
    projection (with a 55 ms `UIPanGestureRecognizer`-style velocity expiry so
    pausing before release never overshoots), and native `dragstart` prevention.
  - **Smart Reading & Finisher Island (posts):** Scrolling into an essay morphs
    the capsule into a live circular progress ring + active section title +
    tabular `%`; tapping blooms a Liquid Glass Table of Contents directly out
    of the bar (downward on desktop, upward on mobile), dragging horizontally
    scrubs the essay at 60 fps like a timeline, scrolling up restores the tabs,
    and reaching the end morphs into a one-tap `Next: <post> →` Finisher.
  - **Inline Glass Search Morph:** Clicking/tapping the split circular search
    orb morphs the capsule in-place into a live search field (`🔍 ↔ ✕`) with
    results blooming right from the bar, while `⌘K` / `/` keeps `0 ms` instant
    modal opening for keyboard users.
- **Mobile TOC, adjacent post navigation, and Craft details:** quiet "On this
  page" disclosure on `<75em` viewports, chronological Newer/Older post links,
  zero-CLS CSS Grid on `/tags/` (raw CLS `0.03464 → 0.00003`, **1,155× less
  shift**), two-edge scroll fades on both tables and code blocks, faint inset
  image outlines, dark-mode squircle silhouette edges, hanging blockquote
  punctuation, and a non-blocking, interruptible 260 ms radial theme reveal.

### Lessons from the fifth pass

**Never put UI buttons inside Markdown render hooks.** Putting `<button>copy</button>`
inside `render-codeblock.html` polluted `.Summary` (`export GOPATH=... copy`),
search descriptions, and RSS feeds. Keeping `.code-block` static in the render
hook and mounting the `position: absolute` copy button in `copy.js` gives zero
layout shift AND spotless excerpts and RSS.

**`<input type="search">` swallows the first `Escape` in Chromium.** Inside a
`<dialog>`, pressing `Escape` while a search input has text clears the input
instead of closing the dialog. Using `type="text" inputmode="search"` makes one
`Escape` always close the modal.

**Never mark unhashed paths `immutable`.** Putting `max-age=31536000, immutable`
on `/images/*` would lock returning readers into stale MP4s, posters, and
unprocessed PNGs for a year. Only Hugo's fingerprinted `*_hu_*` derivatives get
`immutable`; unhashed static media uses `max-age=3600, stale-while-revalidate=86400`.

**An empty `<img alt="">` inside a closed `<dialog>` is a broken image.**
`img.complete && img.naturalWidth === 0` fires on an `<img>` with no `src`.
Creating the lightbox `<img>` lazily on first open keeps zero broken images on
initial load—and seeding it with `srcImg.currentSrc` at the target aspect ratio
before swapping in the high-res `data-zoom` file prevents both blank-box FLIP
aborts on mobile and +90% layout pops on desktop.

**DevTools disables Chromium `prerender`.** Any Playwright or CDP session
triggers `PrerenderingDisabledByDevTools`, silently downgrading `prerender`
rules to `navigational-prefetch`. Measure both hover and zero-hover navigation
honestly, keep `prefetch` `"eager"` on `.site-header` so the nav pill moves
immediately, and keep `prerender` `"moderate"` across internal links for real
visitors.
